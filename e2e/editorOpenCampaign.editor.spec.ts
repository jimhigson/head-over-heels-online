import { expect } from "@playwright/test";

import { campaignFormatVersion } from "../src/model/modelTypes";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import { clickMapRoomButton } from "./testUtils/editorInteractions";
import {
  answerFromEarlierRoutes,
  answerUnreachable,
} from "./testUtils/holdHttp";
import {
  answerSupabaseRpc,
  holdSupabaseRpc,
} from "./testUtils/holdSupabaseRpc";
import {
  createLocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
  uniqueName,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import { signInToLocalSupabaseDb } from "./testUtils/localSupabaseDb/localSupabaseDbClient";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

test("the open dialog shows it is loading until the campaign list arrives, then lists your campaigns, the community's, and the original, in the db's order", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  const alice = await createLocalSupabaseDbUser("alice");
  const bob = await createLocalSupabaseDbUser("bob");
  const myCampaign = uniqueName("my-campaign");
  const castle = uniqueName("castle");
  const dungeon = uniqueName("dungeon");
  const moonbase = uniqueName("moonbase");
  // saved out of order, so the order listed is the db's:
  for (const [user, campaignName] of [
    [bob, moonbase],
    [alice, dungeon],
    [alice, castle],
    [tester, myCampaign],
  ] as const) {
    await saveCampaignToLocalSupabaseDb({
      formatVersion: campaignFormatVersion,
      locator: { type: "db", userId: user.id, campaignName, version: 1 },
      rooms: { skiHeadsMeetingRoom },
    });
  }
  await signInToLocalSupabaseDb(page, tester);
  const campaignList = await holdSupabaseRpc(
    page,
    "get_all_users_latest_campaigns",
  );
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();
  const openDialog = page.getByRole("dialog", { name: "Open campaign" });
  await expect(
    openDialog.getByRole("status", { name: "Loading" }),
  ).toBeVisible();

  campaignList.release(answerFromEarlierRoutes);

  await expect(openDialog.getByRole("status", { name: "Loading" })).toHaveCount(
    0,
  );
  // every other test's campaigns are in the db too:
  await expect(
    openDialog.getByRole("button").filter({
      hasText: new RegExp(
        `^(${[myCampaign, castle, dungeon, moonbase, "original"].join("|")})$`,
      ),
    }),
  ).toHaveText([myCampaign, castle, dungeon, moonbase, "original"]);
  await expect(openDialog).toContainText(
    new RegExp(
      `Your Campaigns.*Community Campaigns.*${alice.username}.*${bob.username}.*Original Remastered`,
    ),
  );
});

test("when the campaign list can't be fetched, the open dialog says so, and still offers the original", async ({
  page,
}) => {
  await answerSupabaseRpc(
    page,
    "get_all_users_latest_campaigns",
    answerUnreachable,
  );
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();
  const openDialog = page.getByRole("dialog", { name: "Open campaign" });

  await expect(openDialog).toContainText("Could not reach the database");
  await expect(
    openDialog
      .getByRole("button")
      .filter({ hasNotText: /^(Create New|Cancel)$/ }),
  ).toHaveText(["original"]);
});

test("reopening the open dialog lists a campaign saved since it last opened", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const firstCampaign = uniqueName("first-campaign");
  const secondCampaign = uniqueName("second-campaign");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: firstCampaign,
      version: 1,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await page.goto("./");
  const openButton = page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true });
  const openDialog = page.getByRole("dialog", { name: "Open campaign" });
  await openButton.click();
  await expect(
    openDialog.getByRole("button", { name: firstCampaign, exact: true }),
  ).toBeVisible();
  await openDialog.getByRole("button", { name: "Cancel" }).click();
  await expect(openDialog).toHaveCount(0);
  // alice saves another campaign while the dialog is closed:
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: secondCampaign,
      version: 1,
    },
    rooms: { skiHeadsMeetingRoom },
  });

  await openButton.click();

  await expect(
    openDialog.getByRole("button", { name: secondCampaign, exact: true }),
  ).toBeVisible();
});

test("choosing a campaign closes the open dialog and shows it is loading until the campaign arrives, then opens it", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const alicesCampaign = uniqueName("alices-campaign");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: alicesCampaign,
      version: 2,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  const campaignLoads = await holdSupabaseRpc(page, "get_latest_campaign");
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  const openDialog = page.getByRole("dialog", { name: "Open campaign" });
  await openDialog
    .getByRole("button", { name: alicesCampaign, exact: true })
    .click();
  await expect(openDialog).toHaveCount(0);
  await expect(page.getByText("Loading campaign...")).toBeVisible();

  campaignLoads.release(answerFromEarlierRoutes);

  await expect(page.getByText("Loading campaign...")).toHaveCount(0);
  await expect(toolbar).toContainText(`Campaign: ‘${alicesCampaign}’ v2`);
});

test("a campaign that fails to load leaves the editor as it was", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const alicesCampaign = uniqueName("alices-campaign");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: alicesCampaign,
      version: 2,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  const campaignLoads = await holdSupabaseRpc(page, "get_latest_campaign");
  await page.goto("./");
  // an edit, which is lost if the campaign is replaced:
  await clickMapRoomButton(page, "up", "add");
  const roomsOnMap = page.locator("[data-room-click]");
  await expect(roomsOnMap).toHaveCount(2);
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Open campaign" })
    .getByRole("button", { name: alicesCampaign, exact: true })
    .click();
  await expect(page.getByText("Loading campaign...")).toBeVisible();

  campaignLoads.release(answerUnreachable);

  await expect(page.getByText("Loading campaign...")).toHaveCount(0);
  await expect(toolbar).toContainText("Campaign: (untitled)");
  await expect(roomsOnMap).toHaveCount(2);
});

test("the original campaign can be opened", async ({ page }) => {
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Open campaign" })
    .getByRole("button", { name: "original", exact: true })
    .click();

  await expect(toolbar).toContainText("Campaign: ‘original’");
});
