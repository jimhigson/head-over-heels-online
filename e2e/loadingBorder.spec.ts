import { expect } from "@playwright/test";

import type { CampaignDirectory } from "../src/db/getAllUsersLatestCampaigns";
import { whilePainting } from "./testUtils/advanceGameTime";
import {
  answerUnreachable,
  answerWithJson,
  type HttpAnswer,
} from "./testUtils/holdHttp";
import { holdSupabaseRpc } from "./testUtils/holdSupabaseRpc";
import { waitForDialog } from "./testUtils/menuNavigation";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

const emptyCampaignDirectory: CampaignDirectory = {};

test.setTimeout(60_000 * osSlowness);

test.beforeEach(async ({ page }) => {
  await setupE2ePage(page);
});

const settlings: Array<[outcome: string, answer: HttpAnswer]> = [
  ["answered", answerWithJson(emptyCampaignDirectory)],
  ["fails", answerUnreachable],
];

for (const [outcome, answer] of settlings) {
  test(`the loading border shows while a db request is in flight, and goes when it ${outcome}`, async ({
    page,
  }) => {
    const listCalls = await holdSupabaseRpc(
      page,
      "get_all_users_latest_campaigns",
    );
    const loadingBorder = page.locator(".loading-border");

    await page.goto("/?track=0");
    await waitForDialog(page, "mainMenu");
    await listCalls.firstCallHeld;

    await test.step("with only the request still loading, the border shows loading", async () => {
      // the request must be all that is loading for the border to be its doing:
      await whilePainting(
        page,
        page.waitForFunction(
          () => window._e2e_store?.getState().assetsLoading.count === 0,
        ),
      );
      await expect(loadingBorder).toBeVisible();
    });

    await test.step("once the request settles, the border stops showing loading", async () => {
      listCalls.release(answer);
      await whilePainting(page, loadingBorder.waitFor({ state: "detached" }));
    });
  });
}
