import type { Page } from "@playwright/test";
import chalk from "chalk";

import type { SpritesheetName } from "../src/sprites/spritesheet/spritesheetData/spritesheetMetaData";
import { needRefreshMenuShown } from "../src/store/slices/gameMenus/gameMenusSlice";
import type { ScreenshotTestOptions } from "./ScreenshotTestOptions";
import { dispatchToStore } from "./testUtils/gameStateQueries";
import { elapsed, formatProjectName, logUpscale } from "./testUtils/logging";
import {
  clickBackButton,
  getCurrentDialogId,
  navigateToSubmenu,
  waitForDialog,
} from "./testUtils/menuNavigation";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import {
  enabledSpritesheets,
  getSubmenuItems,
  logTextLayout,
  spritesheetSuffix,
  takeDialogScreenshot,
  testTimeout,
  type VisitedDialogs,
} from "./testUtils/screenshots";
import { setSpritesheet } from "./testUtils/setSpritesheet";
import { test } from "./testUtils/test";

/**
 * the community games list is the db's, so its dialog is captured where the
 * test owns the db data: `communityGamesSnapshot.localDb.spec.ts`
 */
const submenuItemIdNotVisited = "community";

const traverseMenuDepthFirst = async (
  page: Page,
  visited: VisitedDialogs,
  logHeader: string,
  projectName: string,
  spritesheetName: SpritesheetName,
  depth: number = 0,
): Promise<void> => {
  const currentDialogId = await getCurrentDialogId(page);

  if (!currentDialogId) {
    console.log(`${logHeader} ${elapsed()}: No dialog found, skipping`);
    return;
  }

  if (visited.has(currentDialogId)) {
    console.log(
      `${logHeader} ${elapsed()}: Dialog ${chalk.cyan(currentDialogId)} already visited, skipping`,
    );
    return;
  }

  const indent = "  ".repeat(depth);
  console.log(
    `${logHeader} ${elapsed()}: ${indent}Visiting dialog: ${chalk.cyan(currentDialogId)} (depth: ${depth})`,
  );

  // Mark as visited
  visited.add(currentDialogId);

  // Take screenshot
  await takeDialogScreenshot(
    page,
    currentDialogId,
    logHeader,
    spritesheetSuffix(spritesheetName),
    spritesheetName,
    projectName,
  );

  // Get all submenu items
  const submenuItemIds = (await getSubmenuItems(page)).filter(
    (itemId) => itemId !== submenuItemIdNotVisited,
  );

  console.log(
    `${logHeader} ${elapsed()}: ${indent}Found ${submenuItemIds.length} submenu items: [${submenuItemIds.join(", ")}]`,
  );

  // Visit each submenu (depth-first)
  for (const itemId of submenuItemIds) {
    console.log(
      `${logHeader} ${elapsed()}: ${indent}Descending into submenu via: ${chalk.cyan(itemId)}`,
    );

    // Click the menu item to open submenu
    await navigateToSubmenu(page, itemId, logHeader);

    // Recursively visit the submenu
    await traverseMenuDepthFirst(
      page,
      visited,
      logHeader,
      projectName,
      spritesheetName,
      depth + 1,
    );

    // Go back to parent
    console.log(
      `${logHeader} ${elapsed()}: ${indent}Returning from submenu to: ${chalk.cyan(currentDialogId)}`,
    );
    await clickBackButton(page, logHeader);
  }

  console.log(
    `${logHeader} ${elapsed()}: ${indent}Finished visiting dialog: ${chalk.cyan(currentDialogId)}`,
  );
};

for (const spritesheetName of enabledSpritesheets) {
  test.describe(`Menu Visual Snapshots ${JSON.stringify(spritesheetName)}`, () => {
    test.beforeEach(async ({ page }) => {
      await setupE2ePage(page);
    });

    test(`Snapshot all menu dialogs ${JSON.stringify(spritesheetName)}`, async ({
      page,
    }, testInfo) => {
      const { mainMenuOnly, noUncolourised } = testInfo.project
        .use as ScreenshotTestOptions;
      if (mainMenuOnly || (spritesheetName === "speccy" && noUncolourised)) {
        test.skip();
        return;
      }
      test.setTimeout(testTimeout);

      const formattedName = formatProjectName(testInfo.project.name);

      console.log(`${formattedName} ${elapsed()} starting menu snapshot test`);

      const visited: VisitedDialogs = new Set();

      await test.step("Navigate to home page and wait for main menu", async () => {
        console.log(`${formattedName} ${elapsed()}: Navigating to /`);
        await page.goto("/?track=0");
        // the main menu opens automatically once loaded
        await waitForDialog(page, "mainMenu");
      });

      await logUpscale(page, formattedName);
      await logTextLayout(page, formattedName);

      await test.step(`set sprite option to ${JSON.stringify(spritesheetName)}`, async () => {
        await setSpritesheet(page, formattedName, spritesheetName);
      });

      try {
        await test.step("Traverse menu tree", async () => {
          await traverseMenuDepthFirst(
            page,
            visited,
            formattedName,
            testInfo.project.name,
            spritesheetName,
          );
        });
      } catch (error) {
        console.error(
          `${formattedName} ${elapsed()}: Failed during menu traversal - ${error}`,
        );
        await page.screenshot({
          path: `test-results/traversal-failure-${testInfo.project.name}.png`,
          fullPage: false,
        });
        throw error;
      }

      console.log(
        `${formattedName} ${elapsed()}: ✓ Visited ${visited.size} dialogs: [${Array.from(visited).join(", ")}]`,
      );
    });

    test(`Snapshot needRefresh dialog ${JSON.stringify(spritesheetName)}`, async ({
      page,
    }, testInfo) => {
      const { mainMenuOnly, noUncolourised } = testInfo.project
        .use as ScreenshotTestOptions;
      if (mainMenuOnly || (spritesheetName === "speccy" && noUncolourised)) {
        test.skip();
        return;
      }
      test.setTimeout(testTimeout);

      const formattedName = formatProjectName(testInfo.project.name);

      await page.goto("/?track=0");
      await waitForDialog(page, "mainMenu", { timeout: 5_000 * osSlowness });

      await setSpritesheet(page, formattedName, spritesheetName);

      // the "update required" dialog is shown reactively when the service
      // worker finds a new build, so it can't be reached by menu navigation —
      // dispatch the same action the update flow dispatches
      // the page's own clock is not this process's - 0 is the page's start, so
      // the dialog is drawn as soon as it opens
      await dispatchToStore(page, needRefreshMenuShown({ openedAt: 0 }));

      // the striped LoadingBorder backdrop is shown while the lazy dialog chunk
      // and the selected sprite option's spritesheet load; wait for it to leave
      // the DOM so the dialog's backdrop is deterministic rather than a snapshot
      // of mid-load
      await page
        .locator(".loading-border")
        .waitFor({ state: "detached", timeout: testTimeout });

      await takeDialogScreenshot(
        page,
        "needRefresh",
        formattedName,
        spritesheetSuffix(spritesheetName),
        spritesheetName,
        testInfo.project.name,
      );
    });
  });
}
