import type { Page } from "@playwright/test";

import { getAllUsersLatestCampaigns } from "../src/db/getAllUsersLatestCampaigns";
import { campaignFormatVersion } from "../src/model/modelTypes";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import type { ScreenshotTestOptions } from "./ScreenshotTestOptions";
import { answerWithJson } from "./testUtils/holdHttp";
import { answerSupabaseRpc } from "./testUtils/holdSupabaseRpc";
import {
  createLocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import { localSupabaseDbClient } from "./testUtils/localSupabaseDb/localSupabaseDbClient";
import { formatProjectName } from "./testUtils/logging";
import {
  clickPlayTheGame,
  navigateToSubmenu,
  waitForDialog,
} from "./testUtils/menuNavigation";
import { setupE2ePage } from "./testUtils/pageSetup";
import {
  enabledSpritesheets,
  spritesheetSuffix,
  takeDialogScreenshot,
  testTimeout,
} from "./testUtils/screenshots";
import { setSpritesheet } from "./testUtils/setSpritesheet";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

test.skip(
  ({ browserName }) => browserName !== "chromium",
  "CI's linux runners capture screenshots in chromium only",
);

test.beforeEach(async ({ page }) => {
  await setupE2ePage(page);
});

const dayMs = 24 * 60 * 60 * 1_000;

/**
 * publish alice's and bob's campaigns, and have the page list only those,
 * under their plain names: every other test's campaigns are in the db too, and
 * its usernames are unique to each test
 */
const listOnlyAliceAndBobsCampaigns = async (page: Page) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const bob = await createLocalSupabaseDbUser("bob");
  for (const { user, campaignName, daysAgo } of [
    { user: alice, campaignName: "castle", daysAgo: 3 },
    { user: alice, campaignName: "dungeon", daysAgo: 15 },
    { user: bob, campaignName: "moonbase", daysAgo: 100 },
  ]) {
    await saveCampaignToLocalSupabaseDb(
      {
        formatVersion: campaignFormatVersion,
        locator: { type: "db", userId: user.id, campaignName, version: 1 },
        rooms: { skiHeadsMeetingRoom },
        meta: { published: true },
      },
      { savedAt: new Date(Date.now() - daysAgo * dayMs) },
    );
  }

  await answerSupabaseRpc(
    page,
    "get_all_users_latest_campaigns",
    async (route) => {
      const { [alice.id]: aliceEntry, [bob.id]: bobEntry } =
        await getAllUsersLatestCampaigns(localSupabaseDbClient(), {
          publishedOnly: true,
        });
      await answerWithJson({
        [alice.id]: {
          ...aliceEntry,
          user: { ...aliceEntry.user, username: "alice" },
        },
        [bob.id]: { ...bobEntry, user: { ...bobEntry.user, username: "bob" } },
      })(route);
    },
  );
};

for (const spritesheetName of enabledSpritesheets) {
  test(`Snapshot community games dialog ${JSON.stringify(spritesheetName)}`, async ({
    page,
  }, testInfo) => {
    const { noUncolourised } = testInfo.project.use as ScreenshotTestOptions;
    test.skip(spritesheetName === "speccy" && noUncolourised === true);
    test.setTimeout(testTimeout);

    const formattedName = formatProjectName(testInfo.project.name);
    await listOnlyAliceAndBobsCampaigns(page);

    await page.goto("/?track=0");
    await waitForDialog(page, "mainMenu");
    await setSpritesheet(page, formattedName, spritesheetName);
    await clickPlayTheGame(page, formattedName);
    await waitForDialog(page, "whichGame");
    await navigateToSubmenu(page, "community", formattedName);

    await takeDialogScreenshot(
      page,
      "communityGames",
      formattedName,
      spritesheetSuffix(spritesheetName),
      spritesheetName,
      testInfo.project.name,
    );
  });
}
