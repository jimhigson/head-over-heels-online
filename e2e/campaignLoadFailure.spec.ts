import { expect } from "@playwright/test";

import { jimAtBlockstackingUserId } from "../src/gameInfo";
import { whilePainting } from "./testUtils/advanceGameTime";
import { answerUnreachable } from "./testUtils/holdHttp";
import { holdSupabaseRpc } from "./testUtils/holdSupabaseRpc";
import { startGame } from "./testUtils/menuNavigation";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

const crownsDialogSelector = '[data-dialog-id="crowns"]';
const errorDialogSelector = '[data-dialog-id="errorCaught"]';
const errorReportSelector = '[data-test-id="error-report"]';

test.setTimeout(60_000 * osSlowness);

test.beforeEach(async ({ page }) => {
  // these tests provoke the error dialog
  await setupE2ePage(page, { failOnErrorDialog: false });
});

test("db unreachable - starting a campaign swaps the loading crowns dialog for the error", async ({
  page,
}, testInfo) => {
  const campaignCalls = await holdSupabaseRpc(page, "get_latest_campaign");
  const loadingBanner = page
    .locator(crownsDialogSelector)
    .getByRole("status")
    .filter({ hasText: "LOADING" });

  await startGame(page, testInfo.project.name, "[data-menuitem_id=remake]");

  await test.step("the crowns dialog shows LOADING while the campaign is requested", async () => {
    await campaignCalls.firstCallHeld;
    await whilePainting(page, loadingBanner.waitFor());
  });

  campaignCalls.release(answerUnreachable);

  await test.step("the error dialog opens, reporting the campaign load", async () => {
    await whilePainting(page, page.locator(errorDialogSelector).waitFor());
    await expect(page.locator(errorReportSelector)).toContainText(
      "could not load campaign",
    );
  });

  await test.step("the LOADING banner is gone", async () => {
    await expect(loadingBanner).toHaveCount(0);
  });
});

test("campaign not in the db - booting into it shows the error, with no LOADING banner left", async ({
  page,
}) => {
  await page.goto(
    `/?${new URLSearchParams({ cheats: "1", track: "0", campaignType: "db", campaignName: "e2e-no-such-campaign", campaignAuthorUserId: jimAtBlockstackingUserId })}`,
  );

  await test.step("the error dialog opens, reporting the campaign load", async () => {
    await whilePainting(page, page.locator(errorDialogSelector).waitFor());
    await expect(page.locator(errorReportSelector)).toContainText(
      "could not load campaign",
    );
  });

  await test.step("no LOADING banner is left on screen", async () => {
    await expect(
      page.getByRole("status").filter({ hasText: "LOADING" }),
    ).toHaveCount(0);
  });
});

test("a playtest url whose rooms can't be read shows the error", async ({
  page,
}) => {
  await page.goto(
    `/?${new URLSearchParams({ cheats: "1", track: "0", campaignType: "data", campaignName: "damaged", campaignAuthorUserId: "e2e", roomsData: "not-rooms" })}`,
  );

  await whilePainting(page, page.locator(errorDialogSelector).waitFor());
  await expect(page.locator(errorReportSelector)).toContainText(
    "could not load campaign",
  );
});
