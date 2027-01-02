import type { Page } from "@playwright/test";

import type { CampaignDirectoryDao } from "../src/db/getAllUsersLatestCampaigns";
import { whilePainting } from "./testUtils/advanceGameTime";
import {
  answerUnreachable,
  answerWithJson,
  type HttpAnswer,
} from "./testUtils/holdHttp";
import { holdSupabaseRpc } from "./testUtils/holdSupabaseRpc";
import { formatProjectName } from "./testUtils/logging";
import {
  clickPlayTheGame,
  navigateToSubmenu,
  waitForDialog,
} from "./testUtils/menuNavigation";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

const emptyCampaignDirectoryDao: CampaignDirectoryDao = {};

test.setTimeout(60_000 * osSlowness);

test.beforeEach(async ({ page }) => {
  await setupE2ePage(page);
});

/**
 * opens the main menu, holding everything it requests in the background
 */
const openMainMenuWithBackgroundRequestsHeld = async (page: Page) => {
  // the only request the main menu makes in the background:
  const listCalls = await holdSupabaseRpc(
    page,
    "get_all_users_latest_campaigns",
  );
  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await listCalls.firstCallHeld;
  return listCalls;
};

test("the main menu shows no loading border while only background requests are pending", async ({
  page,
}) => {
  await openMainMenuWithBackgroundRequestsHeld(page);

  await whilePainting(
    page,
    page.locator(".loading-border").waitFor({ state: "detached" }),
  );
});

const settlings = [
  { outcome: "answered", answer: answerWithJson(emptyCampaignDirectoryDao) },
  { outcome: "fails", answer: answerUnreachable },
] satisfies Array<{ outcome: string; answer: HttpAnswer }>;

for (const { outcome, answer } of settlings) {
  test(`opening the community games before they have loaded shows the loading border, which goes when the request ${outcome}`, async ({
    page,
  }, testInfo) => {
    const formattedName = formatProjectName(testInfo.project.name);
    const loadingBorder = page.locator(
      '[data-dialog-id="communityGames"] .loading-border',
    );
    const listCalls = await openMainMenuWithBackgroundRequestsHeld(page);
    // once this goes, only the community games are left to load:
    await whilePainting(
      page,
      page.locator(".loading-border").waitFor({ state: "detached" }),
    );

    await clickPlayTheGame(page, formattedName);
    await waitForDialog(page, "whichGame");
    await navigateToSubmenu(page, "community", formattedName);

    await test.step("with the games still loading, the border shows loading", async () => {
      await whilePainting(page, loadingBorder.waitFor());
    });

    await test.step("once the request settles, the border stops showing loading", async () => {
      listCalls.release(answer);
      await whilePainting(page, loadingBorder.waitFor({ state: "detached" }));
    });
  });
}
