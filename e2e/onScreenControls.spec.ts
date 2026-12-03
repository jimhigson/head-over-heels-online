import { expect } from "@playwright/test";

import {
  connectFakeGamepad,
  disconnectFakeGamepad,
} from "./testUtils/fakeGamepad";
import {
  getPlayableZ,
  paintRenderedFrame,
  waitForPlayableGrounded,
} from "./testUtils/gameStateQueries";
import { startCampaignViaMenu } from "./testUtils/menuNavigation";
import {
  enableOnScreenControls,
  isOnScreenButtonInHud,
  onScreenButtonClientCentre,
  withOnScreenButtonHeld,
} from "./testUtils/onScreenControls";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

test.describe("on-screen control buttons drive the game in touch mode", () => {
  test.setTimeout(120_000 * osSlowness);

  test.beforeEach(async ({ page }) => {
    await setupE2ePage(page);
  });

  test("pressing the jump button makes the playable leave the ground", async ({
    page,
  }, testInfo) => {
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");

    await enableOnScreenControls(page);

    await waitForPlayableGrounded(page);
    // grounded on the start room floor, which is at z=0
    expect(await getPlayableZ(page)).toBe(0);

    await withOnScreenButtonHeld(page, "jump", async () => {
      await expect
        .poll(() => getPlayableZ(page), { timeout: 5_000 * osSlowness })
        .toBeGreaterThan(0);
    });
  });

  test("pressing the menu button opens the in-game main menu", async ({
    page,
  }, testInfo) => {
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");

    await enableOnScreenControls(page);

    await withOnScreenButtonHeld(page, "menu", async () => {
      await expect(page.locator('[data-dialog-id="mainMenu"]')).toBeVisible();
    });
  });

  test("on a touch device, the controls give way to a gamepad and come back when it is unplugged", async ({
    page,
  }, testInfo) => {
    test.skip(
      !testInfo.project.name.startsWith("mobile-"),
      "only touch devices show on-screen controls by default",
    );
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");

    // the room is placed on screen differently with on-screen controls, so
    // it must be rebuilt (a new container) whenever they come or go:
    const roomScrollRendererUid = () =>
      page.evaluate(() => {
        type PixiNode = {
          uid: number;
          label?: null | string;
          children?: PixiNode[];
        };
        const findRoomScrollRenderer = (
          node: PixiNode,
        ): PixiNode | undefined =>
          node.label?.startsWith("RoomScrollRenderer(") ?
            node
          : (node.children ?? [])
              .map(findRoomScrollRenderer)
              .find((found) => found !== undefined);

        const app = window._e2e_pixiApplication as unknown as
          { stage: PixiNode } | undefined;
        const roomScrollRenderer =
          app === undefined ? undefined : findRoomScrollRenderer(app.stage);
        if (roomScrollRenderer === undefined) {
          throw new Error("no room scroll renderer in the pixi scene graph");
        }
        return roomScrollRenderer.uid;
      });

    // the default ("auto") shows them on a touch device with no gamepad:
    await onScreenButtonClientCentre(page, "jump");
    const uidWithControls = await roomScrollRendererUid();

    await connectFakeGamepad(page);
    await paintRenderedFrame(page);
    expect(
      await page.evaluate(
        () => window._e2e_store?.getState().gamepads.connectedGamepadIndexes,
      ),
    ).toEqual([0]);
    expect(await isOnScreenButtonInHud(page, "jump")).toBe(false);
    const uidWithGamepad = await roomScrollRendererUid();
    expect(uidWithGamepad).not.toBe(uidWithControls);

    await disconnectFakeGamepad(page);
    await onScreenButtonClientCentre(page, "jump");
    expect(await roomScrollRendererUid()).not.toBe(uidWithGamepad);
  });

  test("pressing the map button opens the map", async ({ page }, testInfo) => {
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");

    await enableOnScreenControls(page);

    await withOnScreenButtonHeld(page, "map", async () => {
      await expect(page.locator('[data-dialog-id="map"]')).toBeVisible();
    });
  });
});
