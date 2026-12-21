import { expect, type Page } from "@playwright/test";

import type { CampaignDirectory } from "../src/db/getAllUsersLatestCampaigns";
import { whilePainting } from "./testUtils/advanceGameTime";
import {
  answerSupabaseRpc,
  answerUnreachable,
  answerWithJson,
  holdSupabaseRpc,
  recordSupabaseRpcCalls,
  waitForSupabaseRpcCall,
} from "./testUtils/holdSupabaseRpc";
import { formatProjectName } from "./testUtils/logging";
import {
  clickBackButton,
  clickPlayTheGame,
  navigateToSubmenu,
  waitForDialog,
} from "./testUtils/menuNavigation";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

const listFunctionName = "get_all_users_latest_campaigns";

const communityGamesDialogSelector = '[data-dialog-id="communityGames"]';

const campaignDirectory: CampaignDirectory = {
  "e2e-user-a": {
    user: { id: "e2e-user-a", username: "alice", isCurrentUser: false },
    campaigns: {
      castle: {
        name: "castle",
        version: 3,
        created_at: "2026-01-02T03:04:05.000000+00:00",
      },
      dungeon: {
        name: "dungeon",
        version: 1,
        created_at: "2026-02-03T04:05:06.000000+00:00",
      },
    },
  },
  "e2e-user-b": {
    user: { id: "e2e-user-b", username: "bob", isCurrentUser: false },
    campaigns: {
      moonbase: {
        name: "moonbase",
        version: 7,
        created_at: "2026-03-04T05:06:07.000000+00:00",
      },
    },
  },
};

const emptyCampaignDirectory: CampaignDirectory = {};

test.setTimeout(60_000 * osSlowness);

test.beforeEach(async ({ page }) => {
  await setupE2ePage(page);
});

/**
 * from the main menu, open the community games dialog
 */
const openCommunityGames = async (page: Page, logHeader: string) => {
  await clickPlayTheGame(page, logHeader);
  await waitForDialog(page, "whichGame");
  await navigateToSubmenu(page, "community", logHeader);
  await whilePainting(
    page,
    page.locator(communityGamesDialogSelector).waitFor(),
  );
};

test("the main menu requests the community list before the community dialog opens", async ({
  page,
}) => {
  await answerSupabaseRpc(
    page,
    listFunctionName,
    answerWithJson(emptyCampaignDirectory),
  );
  const listRequested = waitForSupabaseRpcCall(page, listFunctionName);

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await listRequested;

  await expect(page.locator(communityGamesDialogSelector)).toHaveCount(0);
});

test("the community dialog shows a spinner while its list loads", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  const listCalls = await holdSupabaseRpc(page, listFunctionName);
  const spinner = page
    .locator(communityGamesDialogSelector)
    .getByRole("status");

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await listCalls.firstCallHeld;
  await openCommunityGames(page, formattedName);

  await test.step("loading, the dialog shows a spinner", async () => {
    await expect(spinner).toBeVisible();
  });

  await test.step("loaded, the spinner goes", async () => {
    listCalls.release(answerWithJson(campaignDirectory));
    await whilePainting(page, spinner.waitFor({ state: "detached" }));
  });
});

test("the community dialog lists every user's campaigns", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  await answerSupabaseRpc(
    page,
    listFunctionName,
    answerWithJson(campaignDirectory),
  );

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await openCommunityGames(page, formattedName);

  await expect(
    page.locator(
      `${communityGamesDialogSelector} [data-menuitem_id^="campaign-"]`,
    ),
  ).toHaveText([/‘castle’/, /‘dungeon’/, /‘moonbase’/]);
});

test("the community dialog lists nothing when there are no campaigns", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  await answerSupabaseRpc(
    page,
    listFunctionName,
    answerWithJson(emptyCampaignDirectory),
  );
  const dialog = page.locator(communityGamesDialogSelector);

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await openCommunityGames(page, formattedName);
  await whilePainting(
    page,
    dialog.getByRole("status").waitFor({ state: "detached" }),
  );

  await test.step("no campaigns are listed", async () => {
    await expect(dialog.locator('[data-menuitem_id^="campaign-"]')).toHaveCount(
      0,
    );
  });

  await test.step("and it is not an error", async () => {
    await expect(dialog.getByText("Failed to load campaigns")).toHaveCount(0);
  });
});

test("the community dialog says so when its list can't be loaded", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  await answerSupabaseRpc(page, listFunctionName, answerUnreachable);

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await openCommunityGames(page, formattedName);

  await expect(
    page
      .locator(communityGamesDialogSelector)
      .getByText("Failed to load campaigns"),
  ).toBeVisible();
});

test("the community dialog shows the list the main menu is fetching, and reopening it later lists a campaign saved since", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  // the list is only fetched afresh once it is a couple of seconds old:
  await page.clock.install();
  let directoryInDb = campaignDirectory;
  const heldList = await holdSupabaseRpc(page, listFunctionName);
  const listCalls = recordSupabaseRpcCalls(page, listFunctionName);
  const campaignItems = page.locator(
    `${communityGamesDialogSelector} [data-menuitem_id^="campaign-"]`,
  );

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await heldList.firstCallHeld;

  await test.step("opened while the main menu's request is in flight, the dialog shows its answer", async () => {
    await openCommunityGames(page, formattedName);
    heldList.release((route) => answerWithJson(directoryInDb)(route));
    await expect(campaignItems).toHaveCount(3);
    expect(listCalls).toHaveLength(1);
  });

  await test.step("carol saves a campaign; back out, and later open again", async () => {
    directoryInDb = {
      ...campaignDirectory,
      "e2e-user-c": {
        user: { id: "e2e-user-c", username: "carol", isCurrentUser: false },
        campaigns: {
          tower: {
            name: "tower",
            version: 1,
            created_at: "2026-04-05T06:07:08.000000+00:00",
          },
        },
      },
    };
    await clickBackButton(page, formattedName);
    await waitForDialog(page, "whichGame");
    await page.clock.fastForward(2_000);
    await navigateToSubmenu(page, "community", formattedName);
  });

  await test.step("carol's campaign is listed", async () => {
    await expect(campaignItems).toHaveCount(4);
  });
});

test("reopening the community dialog after its list failed to load shows the list", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  await answerSupabaseRpc(page, listFunctionName, answerUnreachable);
  const dialog = page.locator(communityGamesDialogSelector);

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");

  await test.step("open while the db is unreachable, and see the failure", async () => {
    await openCommunityGames(page, formattedName);
    await expect(dialog.getByText("Failed to load campaigns")).toBeVisible();
  });

  await test.step("the db comes back; back out and open again", async () => {
    // routed after, so it answers in place of the unreachable route:
    await answerSupabaseRpc(
      page,
      listFunctionName,
      answerWithJson(campaignDirectory),
    );
    await clickBackButton(page, formattedName);
    await waitForDialog(page, "whichGame");
    await navigateToSubmenu(page, "community", formattedName);
  });

  await test.step("the list shows", async () => {
    await expect(dialog.locator('[data-menuitem_id^="campaign-"]')).toHaveCount(
      3,
    );
  });
});

test("the main menu requests the community list again after clearing all data", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  await answerSupabaseRpc(
    page,
    listFunctionName,
    answerWithJson(emptyCampaignDirectory),
  );
  const listCalls = recordSupabaseRpcCalls(page, listFunctionName);

  await test.step("the main menu requests the list as it shows", async () => {
    const prefetched = waitForSupabaseRpcCall(page, listFunctionName);
    await page.goto("/?track=0");
    await waitForDialog(page, "mainMenu");
    await (await prefetched).response();
  });

  await test.step("showing the main menu again uses the list it already has", async () => {
    await navigateToSubmenu(page, "options", formattedName);
    await waitForDialog(page, "modernisationOptions");
    await clickBackButton(page, formattedName);
    await waitForDialog(page, "mainMenu");
    expect(listCalls).toHaveLength(1);
  });

  await test.step("after clearing all data (a second press confirms), the main menu requests the list again", async () => {
    const requestedAgain = waitForSupabaseRpcCall(page, listFunctionName);
    await navigateToSubmenu(page, "options", formattedName);
    await waitForDialog(page, "modernisationOptions");
    const clearAllDataItem = page.locator('[data-menuitem_id="clearAllData"]');
    await clearAllDataItem.click();
    await expect(clearAllDataItem).toContainText("Press again to confirm");
    await clearAllDataItem.click();
    await waitForDialog(page, "mainMenu");
    await requestedAgain;
  });
});
