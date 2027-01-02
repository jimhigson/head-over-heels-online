import { expect, type Page } from "@playwright/test";

import type { CampaignDirectoryDao } from "../src/db/getAllUsersLatestCampaigns";
import { jimAtBlockstackingUserId } from "../src/gameInfo";
import { whilePainting } from "./testUtils/advanceGameTime";
import {
  waitForCurrentPlayable,
  waitForGameState,
} from "./testUtils/gameStateQueries";
import { answerWithJson } from "./testUtils/holdHttp";
import {
  answerSupabaseRpc,
  recordSupabaseRpcCalls,
} from "./testUtils/holdSupabaseRpc";
import { formatProjectName } from "./testUtils/logging";
import {
  clickPlayTheGame,
  exitCrownsDialog,
  navigateToSubmenu,
  openInGameMainMenu,
  waitForDialog,
} from "./testUtils/menuNavigation";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

const campaignName = "swops_test";

/**
 * lists one real db campaign, so it can be started from the community games
 */
const campaignDirectoryDao: CampaignDirectoryDao = {
  [jimAtBlockstackingUserId]: {
    user: {
      id: jimAtBlockstackingUserId,
      username: "jim",
      isCurrentUser: false,
    },
    campaigns: {
      [campaignName]: {
        name: campaignName,
        version: 1,
        created_at: "2026-01-02T03:04:05.000000+00:00",
      },
    },
  },
};

test.setTimeout(120_000 * osSlowness);

test.beforeEach(async ({ page }) => {
  await setupE2ePage(page);
  await answerSupabaseRpc(
    page,
    "get_all_users_latest_campaigns",
    answerWithJson(campaignDirectoryDao),
  );
});

/**
 * from the main menu, start the campaign from the community games
 */
const startFromCommunityGames = async (page: Page, logHeader: string) => {
  await clickPlayTheGame(page, logHeader);
  await waitForDialog(page, "whichGame");
  await navigateToSubmenu(page, "community", logHeader);
  await whilePainting(
    page,
    page.locator('[data-dialog-id="communityGames"]').waitFor(),
  );
  await navigateToSubmenu(
    page,
    `campaign-${jimAtBlockstackingUserId}-${campaignName}`,
    logHeader,
  );
  await waitForGameState(page);
  await exitCrownsDialog(page, logHeader);
  await waitForCurrentPlayable(page);
};

/**
 * from the game, quit back to the main menu
 */
const quitToMainMenu = async (page: Page, logHeader: string) => {
  await openInGameMainMenu(page, logHeader);
  await navigateToSubmenu(page, "quitGame", logHeader);
  await waitForDialog(page, "quitGameConfirm");
  await navigateToSubmenu(page, "yes", logHeader);
  await waitForDialog(page, "score");
  await page.click('[data-dialog-id="score"]');
  await waitForDialog(page, "mainMenu");
};

test("a db campaign started, quit and started again plays both times, loaded from the db once", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  const campaignCalls = recordSupabaseRpcCalls(page, "get_latest_campaign");

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");

  await test.step("start the campaign", async () => {
    await startFromCommunityGames(page, formattedName);
  });

  await test.step("quit to the main menu", async () => {
    await quitToMainMenu(page, formattedName);
  });

  await test.step("start the campaign again", async () => {
    await startFromCommunityGames(page, formattedName);
  });

  // the second start reuses the campaign loaded for the first
  expect(campaignCalls).toHaveLength(1);
});

test("a db campaign started again after clearing all data is loaded from the db again", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  const campaignCalls = recordSupabaseRpcCalls(page, "get_latest_campaign");

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");

  await test.step("start the campaign", async () => {
    await startFromCommunityGames(page, formattedName);
  });

  await test.step("quit to the main menu", async () => {
    await quitToMainMenu(page, formattedName);
  });

  await test.step("clear all data from the options, which takes a second press to confirm", async () => {
    await navigateToSubmenu(page, "options", formattedName);
    await waitForDialog(page, "modernisationOptions");
    const clearAllDataItem = page.locator('[data-menuitem_id="clearAllData"]');
    await clearAllDataItem.click();
    await expect(clearAllDataItem).toContainText("Press again to confirm");
    await clearAllDataItem.click();
    await waitForDialog(page, "mainMenu");
  });

  await test.step("start the campaign again", async () => {
    await startFromCommunityGames(page, formattedName);
  });

  expect(campaignCalls).toHaveLength(2);
});
