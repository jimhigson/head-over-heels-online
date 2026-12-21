import { defineConfig, devices } from "@playwright/test";
import getPort, { portNumbers } from "get-port";
import { produce } from "immer";
import { tmpdir } from "node:os";
import path from "node:path";

import type { ScreenshotTestOptions } from "./e2e/ScreenshotTestOptions";

const desktopSize = {
  // this size gives us an upscale of exactly 2 for the game in default settings - hopefully
  // being an exact power of 2 will help with deterministic rendering on GPUs on different hardware
  // (ie, upscaling by 7 would be more difficult ratios and potentially messier)
  // this is also smaller than real phones, so that we get smaller screenshot files on disc
  viewport: { width: 512, height: 384 },
  deviceScaleFactor: 1,
};
// macOS 27 denies Firefox's shared app-data dir to terminal-launched processes:
// https://github.com/microsoft/playwright/issues/42768
const firefoxAppDataDir = path.join(tmpdir(), "playwright-firefox-app-data");
const firefoxLaunchOptions = {
  env: {
    ...process.env,
    MOZ_APP_DATA: firefoxAppDataDir,
    MOZ_LOCAL_APP_DATA: firefoxAppDataDir,
  },
};
const phoneSize = {
  // again, results in 2x upscale for the game area, but in an aspect ratio more plausible for a phone,
  // even though a fictitious size - real phones are much higher res than this
  viewport: { width: 640, height: 300 },
  // setting to 1 removes css scaling, which can be inconsistent between platforms for visual regression
  deviceScaleFactor: 1,
};

// Playwright re-imports this config in every worker process, so a bare
// `await getPort()` would hand each worker a different port and only the
// main runner would match the actual preview server. Pick once in the
// parent and stash it in an env var that forked workers inherit.
const inheritedPort: string | undefined = process.env.PW_WEBSERVER_PORT;
const isRootPlaywrightProcess = inheritedPort === undefined;
// below every OS's ephemeral range (linux 32768+, macos/windows 49152+): an
// ephemeral port can be handed to an outgoing socket between this check and
// the server binding it
const webserverPort =
  isRootPlaywrightProcess ?
    await getPort({ port: portNumbers(5_300, 5_399) })
  : Number(inheritedPort);

if (isRootPlaywrightProcess) {
  console.log("playwright.config.ts: webserverPort:", webserverPort);
  process.env.PW_WEBSERVER_PORT = String(webserverPort);
}

/**
 * headless Chromium on Linux resolves font hinting/subpixel-positioning from
 * a fontconfig query at launch, and lands in one of two discrete, otherwise
 * fully deterministic rendering modes depending on that VM's fontconfig
 * state: normal crisp integer-hinted text, or a subpixel-positioned mode with
 * a +2px title/body gap and antialiased glyph edges. Disabling subpixel
 * positioning pins every runner to the crisp mode, matching the committed
 * baselines - see https://chromium.googlesource.com/chromium/src/+/e1b855d4545dc4fff19cee500d7ce105126f3bd2
 */
const chromiumFontRenderingLaunchOptions = {
  args: [
    // fix *where* glyphs are placed, but not how they are rasterised or measured
    "--disable-font-subpixel-positioning",
    // fix the rasterisation of the fonts:
    "--font-render-hinting=full",
    "--disable-lcd-text",
  ],
};

export default defineConfig<ScreenshotTestOptions>({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  testIgnore: [
    // the level editor is a separate app on a separate server - see
    // playwright.editor.config.ts
    "**/*.editor.spec.ts",
    // the e2e db runs in docker, which only CI's linux runners have
    ...(process.env.CI && process.platform !== "linux" ?
      ["**/*.localDb.spec.ts"]
    : []),
  ],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // no retries: tests must be deterministic, determinism failure is
  // a real failure
  retries: 0,
  reporter: "html",
  use: {
    baseURL: `http://localhost:${webserverPort}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  snapshotPathTemplate:
    "{testDir}/{testFileDir}/{testFileName}-snapshots/{projectName}/{arg}{ext}",

  projects: [
    {
      name: "chromium-desktop",
      use: {
        ...devices["Desktop Chrome"],
        ...desktopSize,
        launchOptions: chromiumFontRenderingLaunchOptions,
      },
    },
    {
      name: "firefox-desktop",
      use: {
        ...devices["Desktop Firefox"],
        ...desktopSize,
        launchOptions: firefoxLaunchOptions,
      },
    },
    {
      name: "webkit-desktop",
      use: {
        ...devices["Desktop Safari"],
        ...desktopSize,
      },
    },
    {
      name: "mobile-chrome",
      use: {
        ...devices["Pixel 5 landscape"],
        ...phoneSize,
        launchOptions: chromiumFontRenderingLaunchOptions,
      },
    },
    {
      name: "mobile-safari",
      use: {
        ...devices["iPhone 12 Pro Max landscape"],
        ...phoneSize,
      },
    },
    {
      name: "mobile-safari-portrait",
      testMatch: ["roomSnapshots.spec.ts", "menuSnapshotsMainMenu.spec.ts"],
      use: {
        ...devices["iPhone 15 Pro"],
        ...produce(phoneSize, (draft) => {
          const {
            viewport: { height, width },
          } = draft;

          draft.viewport.height = width;
          draft.viewport.width = height;
        }),
        // this portrait test is only to do a quick test for general correctness of rendering
        // since the game is played in landscape mode
        rooms: ["blacktooth1head"],
        // we're only testing layout for portrait mode, so uncolourised doesn't matter:
        noUncolourised: true,
        // keep to just the main menu to check the rotation is done correctly
        mainMenuOnly: true,
      },
    },
  ],

  webServer: {
    // strict: a taken port fails loudly, rather than vite serving on another
    // port while this waits on the original until it times out
    command: `pnpm preview:game --port ${webserverPort} --strictPort`,
    url: `http://localhost:${webserverPort}`,
    // vite reports its port and any bind trouble on stdout
    stdout: "pipe",
    // Each run picks a fresh port above, so there is never a previous
    // server to reuse
    reuseExistingServer: false,
  },
});
