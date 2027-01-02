import { expect, type Page } from "@playwright/test";

import { campaignFormatVersion } from "../src/model/modelTypes";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import { whilePainting } from "./testUtils/advanceGameTime";
import {
  answerFromEarlierRoutes,
  answerUnreachable,
} from "./testUtils/holdHttp";
import {
  answerSupabaseRpc,
  holdSupabaseRpc,
  recordSupabaseRpcCalls,
  waitForSupabaseRpcAnswer,
  waitForSupabaseRpcCall,
} from "./testUtils/holdSupabaseRpc";
import {
  createLocalSupabaseDbUser,
  type LocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
  uniqueName,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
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

test.use({ useLocalSupabaseDb: true });

const listFunctionName = "get_all_users_latest_campaigns";

const communityGamesDialogSelector = '[data-dialog-id="communityGames"]';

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

/**
 * the community dialog's items for these users' campaigns - every other
 * test's are in the db too
 */
const campaignItemsBy = (page: Page, users: LocalSupabaseDbUser[]) =>
  page.locator(
    users
      .map(
        ({ id }) =>
          `${communityGamesDialogSelector} [data-menuitem_id^="campaign-${id}-"]`,
      )
      .join(", "),
  );

/**
 * alice's and bob's campaigns, published for the community. Saved out of
 * order, so the order they are listed in is the db's
 */
const publishCommunityCampaigns = async () => {
  const alice = await createLocalSupabaseDbUser("alice");
  const bob = await createLocalSupabaseDbUser("bob");
  const castle = uniqueName("castle");
  const dungeon = uniqueName("dungeon");
  const moonbase = uniqueName("moonbase");
  for (const { user, campaignName } of [
    { user: bob, campaignName: moonbase },
    { user: alice, campaignName: dungeon },
    { user: alice, campaignName: castle },
  ]) {
    await saveCampaignToLocalSupabaseDb({
      formatVersion: campaignFormatVersion,
      locator: { type: "db", userId: user.id, campaignName, version: 1 },
      rooms: { skiHeadsMeetingRoom },
      meta: { published: true },
    });
  }
  return { alice, bob, castle, dungeon, moonbase };
};

test("the community dialog shows without waiting for io if opened after the main menu has pre-fetched the directory", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  const { alice, bob, castle, dungeon, moonbase } =
    await publishCommunityCampaigns();
  const listAnswered = waitForSupabaseRpcAnswer(page, listFunctionName);

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await listAnswered;
  // the dialog's own refresh, held for the rest of the test:
  const refreshCalls = await holdSupabaseRpc(page, listFunctionName);
  await openCommunityGames(page, formattedName);
  await refreshCalls.firstCallHeld;

  await expect(campaignItemsBy(page, [alice, bob])).toHaveText([
    new RegExp(`‘${castle}’`),
    new RegExp(`‘${dungeon}’`),
    new RegExp(`‘${moonbase}’`),
  ]);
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
    listCalls.release(answerFromEarlierRoutes);
    await whilePainting(page, spinner.waitFor({ state: "detached" }));
  });
});

test("the community dialog lists every user's campaigns, in the db's order", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  const { alice, bob, castle, dungeon, moonbase } =
    await publishCommunityCampaigns();

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await openCommunityGames(page, formattedName);

  await expect(campaignItemsBy(page, [alice, bob])).toHaveText([
    new RegExp(`‘${castle}’`),
    new RegExp(`‘${dungeon}’`),
    new RegExp(`‘${moonbase}’`),
  ]);
});

test("the community dialog lists only campaigns in the game's own format, not older or newer ones", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  const alice = await createLocalSupabaseDbUser("alice");
  for (const { campaignName, formatVersion } of [
    { campaignName: "older", formatVersion: campaignFormatVersion - 1 },
    { campaignName: "own", formatVersion: campaignFormatVersion },
    { campaignName: "newer", formatVersion: campaignFormatVersion + 1 },
  ]) {
    await saveCampaignToLocalSupabaseDb({
      formatVersion,
      locator: { type: "db", userId: alice.id, campaignName, version: 1 },
      rooms: { skiHeadsMeetingRoom },
      meta: { published: true },
    });
  }

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await openCommunityGames(page, formattedName);

  await expect(campaignItemsBy(page, [alice])).toHaveText([/‘own’/]);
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

test("the community dialog shows the list the main menu is fetching, and reopening it lists a campaign saved since", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
  const { alice, bob } = await publishCommunityCampaigns();
  const carol = await createLocalSupabaseDbUser("carol");
  const heldList = await holdSupabaseRpc(page, listFunctionName);
  const listCalls = recordSupabaseRpcCalls(page, listFunctionName);
  const campaignItems = campaignItemsBy(page, [alice, bob, carol]);

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");
  await heldList.firstCallHeld;

  await test.step("opened while the main menu's request is in flight, the dialog shows its answer", async () => {
    await openCommunityGames(page, formattedName);
    heldList.release(answerFromEarlierRoutes);
    await expect(campaignItems).toHaveCount(3);
    expect(listCalls).toHaveLength(1);
  });

  await test.step("carol saves a campaign; back out, and open again", async () => {
    await saveCampaignToLocalSupabaseDb({
      formatVersion: campaignFormatVersion,
      locator: {
        type: "db",
        userId: carol.id,
        campaignName: "tower",
        version: 1,
      },
      rooms: { skiHeadsMeetingRoom },
      meta: { published: true },
    });
    await clickBackButton(page, formattedName);
    await waitForDialog(page, "whichGame");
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
  const { alice, bob } = await publishCommunityCampaigns();
  let supabaseDbReachable = false;
  await answerSupabaseRpc(page, listFunctionName, (route) =>
    (supabaseDbReachable ? answerFromEarlierRoutes : answerUnreachable)(route),
  );
  const dialog = page.locator(communityGamesDialogSelector);

  await page.goto("/?track=0");
  await waitForDialog(page, "mainMenu");

  await test.step("open while the db is unreachable, and see the failure", async () => {
    await openCommunityGames(page, formattedName);
    await expect(dialog.getByText("Failed to load campaigns")).toBeVisible();
  });

  await test.step("the db comes back; back out and open again", async () => {
    supabaseDbReachable = true;
    await clickBackButton(page, formattedName);
    await waitForDialog(page, "whichGame");
    await navigateToSubmenu(page, "community", formattedName);
  });

  await test.step("the list shows", async () => {
    await expect(campaignItemsBy(page, [alice, bob])).toHaveCount(3);
  });
});

test("the main menu requests the community list again after clearing all data", async ({
  page,
}, testInfo) => {
  const formattedName = formatProjectName(testInfo.project.name);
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
    await navigateToSubmenu(page, "options", formattedName);
    await waitForDialog(page, "modernisationOptions");
    const clearAllDataItem = page.locator('[data-menuitem_id="clearAllData"]');
    await clearAllDataItem.click();
    await expect(clearAllDataItem).toContainText("Press again to confirm");
    const requestedAgain = waitForSupabaseRpcCall(page, listFunctionName);
    await clearAllDataItem.click();
    await waitForDialog(page, "mainMenu");
    await requestedAgain;
    expect(listCalls).toHaveLength(2);
  });
});
