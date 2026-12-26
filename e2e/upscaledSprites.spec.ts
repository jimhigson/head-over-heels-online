import { expect, type Page } from "@playwright/test";
import type { Container, Texture } from "pixi.js";

import { maxSmoothingFailures } from "../src/store/slices/smoothing/smoothingSlice";
import {
  fastForwardGameTime,
  whilePainting,
} from "./testUtils/advanceGameTime";
import { enableSmoothUpscaledSprites } from "./testUtils/enableSmoothUpscaledSprites";
import {
  paintRenderedFrame,
  setZeroGameSpeed,
  snapshotE2eCursor,
  waitForEventOnBus,
  waitForGameReady,
} from "./testUtils/gameStateQueries";
import { formatProjectName } from "./testUtils/logging";
import {
  navigateToSubmenu,
  openInGameMainMenu,
  startCampaignViaMenu,
} from "./testUtils/menuNavigation";
import { enableOnScreenControls } from "./testUtils/onScreenControls";
import { setupE2ePage } from "./testUtils/pageSetup";
import {
  roomScreenshotOptions,
  testTimeout,
  upscaledSpritesHudTextMaxDiffPixelRatio,
} from "./testUtils/screenshots";
import { test } from "./testUtils/test";

// the upscaled captures have baselines for these two projects only, matching
// where the camera-rotation snapshots run
const projectNames = ["chromium-desktop", "mobile-safari"];
test.beforeEach(() => {
  const { name } = test.info().project;
  test.skip(
    !projectNames.includes(name),
    `upscaled-sprite snapshots are not browser-specific; run only on ${projectNames.join(", ")}`,
  );
});

/**
 * the live hud's identity and the textures it draws: pixi's own `uid` for the
 * hud container (so a rebuild is detectable), and every texture that is not
 * the shared empty one as `label: resolution` pairs. Reading this off the
 * scene graph is ground truth for both "is this drawn from an upscaled bake"
 * and "was the hud rebuilt", neither of which pixels can tell apart
 */
const hudRendererState = (page: Page) =>
  page.evaluate(() => {
    const findHud = (node: Container): Container | undefined => {
      if (node.label === "HudRenderer") {
        return node;
      }
      for (const child of node.children) {
        const found = findHud(child as Container);
        if (found !== undefined) {
          return found;
        }
      }
      return undefined;
    };
    const hud = findHud(window.__PIXI_APP__!.stage);
    if (hud === undefined) {
      throw new Error("no hud in the pixi scene graph");
    }

    const resolutions: Record<string, number> = {};
    const walk = (node: Container, path: string) => {
      const here = `${path}/${node.label}`;
      const { texture } = node as { texture?: Texture };
      if (
        texture !== undefined &&
        texture.source !== undefined &&
        // an empty string (eg a zero shield count) draws nothing, so has no
        // rendering to be smoothed
        texture.label !== "EMPTY"
      ) {
        resolutions[here] = texture.source.resolution;
      }
      for (const child of node.children) {
        walk(child as Container, here);
      }
    };
    walk(hud, "");
    return { uid: hud.uid, resolutions };
  });

/**
 * enough that a per-frame rebuild could not hide: the reported bug destroyed
 * and rebuilt the hud on every single frame
 */
const framesToProveTheHudSurvives = 30;

/**
 * make the first smoothings come back blank with no error reported, simulating
 * a real GPU failure mode
 */
const makeSmoothedTextureBlank = (page: Page, smoothingsToBlank: number) =>
  page.addInitScript((smoothingsToBlank) => {
    const { readPixels } = WebGL2RenderingContext.prototype;
    let smoothingsRead = 0;
    WebGL2RenderingContext.prototype.readPixels = function (
      this: WebGL2RenderingContext,
      ...args: unknown[]
    ) {
      const [, , width, height] = args as [number, number, number, number];
      // only a whole smoothed sheet is read back at this size
      const isSmoothedSheet = width * height > 1_000_000;
      if (isSmoothedSheet && smoothingsRead++ < smoothingsToBlank) {
        return;
      }
      (readPixels as (...args: unknown[]) => void).apply(this, args);
    };
  }, smoothingsToBlank);

const skipReason =
  "smooths more than once, which takes minutes in software rendering";

test.describe("upscaled sprites", () => {
  // the smoothing bake takes minutes where rendering is in software (eg CI's
  // SwiftShader)
  test.setTimeout(testTimeout);

  test.beforeEach(async ({ page }) => {
    await setupE2ePage(page);
  });

  test("turning it on live upscales the hud, not only the room", async ({
    page,
  }, testInfo) => {
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");
    // the touch hud is the densest one - a joystick, arcade buttons and their
    // labels on top of the icons the pointer hud also shows
    await enableOnScreenControls(page);

    await enableSmoothUpscaledSprites(page);

    // ground truth first: every hud texture must report the upscaled bake,
    // not just the ones a screenshot's tolerance happens to catch:
    const { resolutions } = await hudRendererState(page);
    expect(Object.keys(resolutions).length).toBeGreaterThan(0);
    expect(
      Object.entries(resolutions).filter(([, resolution]) => resolution === 1),
    ).toEqual([]);

    await setZeroGameSpeed(page);
    await paintRenderedFrame(page);

    await expect(page).toHaveScreenshot(
      "upscaled-sprites-hud-live-toggle.png",
      {
        ...roomScreenshotOptions(testInfo.project.name),
        maxDiffPixels: undefined,
        maxDiffPixelRatio: upscaledSpritesHudTextMaxDiffPixelRatio,
      },
    );
  });

  test("a smoothing that comes back blank is tried again, and the dialog says so", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-safari", skipReason);
    test.setTimeout(testTimeout * maxSmoothingFailures);
    await makeSmoothedTextureBlank(page, 1);
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");
    await enableOnScreenControls(page);

    // the art is loaded already, so only a retry asks for it again - held, so
    // the retry lasts until its dialog has been seen
    const { promise: artReleased, resolve: releaseArt } =
      Promise.withResolvers<void>();
    const artUrl = /\/spritesBlockstack[^/]*\.webp/;
    await page.route(artUrl, async (route) => {
      await artReleased;
      await route.fallback();
    });
    const retryStarted = page.waitForRequest(artUrl);
    const smoothed = enableSmoothUpscaledSprites(page);
    await retryStarted;

    const dialog = page.locator('[data-dialog-id="smoothing"]');
    // the dialog waits before showing, then again before closing
    await fastForwardGameTime(page, 1_000);
    await expect(dialog).toContainText("Retrying (2 of 3)");
    releaseArt();
    await smoothed;
    await fastForwardGameTime(page, 1_000);
    await dialog.waitFor({ state: "detached" });

    await setZeroGameSpeed(page);
    await paintRenderedFrame(page);

    // the same as when the first smoothing works
    await expect(page).toHaveScreenshot(
      "upscaled-sprites-hud-live-toggle.png",
      {
        ...roomScreenshotOptions(testInfo.project.name),
        maxDiffPixels: undefined,
        maxDiffPixelRatio: upscaledSpritesHudTextMaxDiffPixelRatio,
      },
    );
  });

  test("after too many blank smoothings the game draws normal sprites, and keeps no blank sheet", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-safari", skipReason);
    test.setTimeout(testTimeout * maxSmoothingFailures);
    await makeSmoothedTextureBlank(page, maxSmoothingFailures);
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");
    await enableOnScreenControls(page);
    await setZeroGameSpeed(page);
    await paintRenderedFrame(page);
    const drawnWithNormalSprites = await page.screenshot();

    await expect(enableSmoothUpscaledSprites(page)).rejects.toThrow(
      `failed ${maxSmoothingFailures} times`,
    );
    await whilePainting(
      page,
      page
        .locator('[data-dialog-id="smoothing"]')
        .waitFor({ state: "detached" }),
    );
    await paintRenderedFrame(page);

    expect(
      (await page.screenshot()).equals(drawnWithNormalSprites),
      "the game is drawn as it was before smoothing was turned on",
    ).toBe(true);
    expect(
      await page.evaluate(async () => {
        const cacheNames = await caches.keys();
        const requests = await Promise.all(
          cacheNames.map(async (name) => (await caches.open(name)).keys()),
        );
        return requests
          .flat()
          .filter(({ url }) => url.includes("/upscaled-spritesheets/")).length;
      }),
      "nothing is stored on the device",
    ).toBe(0);
  });

  test("opening a display menu does not rebuild the hud every frame", async ({
    page,
  }, testInfo) => {
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");
    await enableOnScreenControls(page);
    await enableSmoothUpscaledSprites(page);

    // the option a paused tick renders under is derived per tick, so a menu
    // being open is exactly the state that can rebuild the hud endlessly -
    // and at this baked upscale factor every rebuild re-rasterises the hud's text into
    // freshly allocated upscaled textures
    const logHeader = formatProjectName(testInfo.project.name);
    await openInGameMainMenu(page, logHeader);
    await navigateToSubmenu(page, "options", logHeader);
    await page.locator('[data-dialog-id="modernisationOptions"]').waitFor();
    await navigateToSubmenu(page, "display", logHeader);
    await page.locator('[data-dialog-id="displayOptions"]').waitFor();
    await paintRenderedFrame(page);

    const { uid: uidWhileOpen } = await hudRendererState(page);
    // frames are what rebuilds the hud, so drawing a run of them is the test -
    // an e2e build draws none on its own, so waiting would prove nothing
    for (let frame = 0; frame < framesToProveTheHudSurvives; frame++) {
      await paintRenderedFrame(page);
    }

    // pixi hands out a fresh uid per container, so an unchanged one is proof
    // the hud instance survived, rather than being destroyed and rebuilt on
    // every one of the frames rendered in between
    expect((await hudRendererState(page)).uid).toBe(uidWhileOpen);
  });

  test("the game starts when smooth upscaling is already on at boot", async ({
    page,
  }, testInfo) => {
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");
    await enableSmoothUpscaledSprites(page);

    // reloading resumes the game with the setting persisted on, so the very
    // first frame is rendered upscaled rather than transitioning into it:
    const reloadedAt = performance.now();
    await page.reload();
    await waitForGameReady(page);
    const afterReload = await snapshotE2eCursor(page);

    // frames are drawn until one comes from the smoothed sheet, so the mark it
    // leaves is ground truth - a black canvas (the reported bug) would never
    // reach it:
    await waitForEventOnBus(page, {
      name: "frameRendered",
      afterId: afterReload,
      arg: undefined,
      match: (payload) => payload.spritesheetSmoothUpscale > 1,
    });
    console.log(
      `[smoothing-bake] first smoothed frame ${Math.round(performance.now() - reloadedAt)}ms after reload`,
    );
    expect(
      await page.evaluate(
        () => performance.getEntriesByName("first-gameplay").length,
      ),
    ).toBe(1);

    // a screenshot of exactly this combined view (hold dialog over the canvas)
    // is the direct regression guard for the reported black canvas:
    await setZeroGameSpeed(page);
    await paintRenderedFrame(page);

    await expect(page).toHaveScreenshot(
      "upscaled-sprites-boot-after-reload.png",
      {
        ...roomScreenshotOptions(testInfo.project.name),
        maxDiffPixels: undefined,
        maxDiffPixelRatio: upscaledSpritesHudTextMaxDiffPixelRatio,
      },
    );
  });
});
