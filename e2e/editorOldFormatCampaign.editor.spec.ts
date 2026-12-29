import { expect } from "@playwright/test";

import { loadCampaignFixtureFromDb } from "../src/_testUtils/loadCampaignFixtureFromDb";
import {
  type Campaign,
  campaignFormatVersion,
  type DbCampaignLocator,
} from "../src/model/modelTypes";
import { editorLocalStorageFromV27 } from "./fixtures/editorLocalStorageFromV27";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import { clickMapRoomButton } from "./testUtils/editorInteractions";
import {
  createLocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
  uniqueName,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import {
  localSupabaseDbClient,
  signInToLocalSupabaseDb,
} from "./testUtils/localSupabaseDb/localSupabaseDbClient";
import { seedCapturedLocalStorage } from "./testUtils/saveFixtures";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

/**
 * rooms held their own id until campaign format 2
 */
const roomsInFormat1 = {
  skiHeadsMeetingRoom: { ...skiHeadsMeetingRoom, id: "skiHeadsMeetingRoom" },
};

test("cancelling the migration of an older campaign leaves the campaign that was open as it was", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const openCampaign = uniqueName("open-campaign");
  const oldCampaign = uniqueName("old-campaign");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: openCampaign,
      version: 3,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await saveCampaignToLocalSupabaseDb({
    formatVersion: 1,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: oldCampaign,
      version: 1,
    },
    rooms: roomsInFormat1,
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: openCampaign, campaignAuthorUserId: alice.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText(`Campaign: ‘${openCampaign}’ v3`);

  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  await page
    .getByRole("button", { name: `Old versions of ${oldCampaign}` })
    .click();
  await page.getByRole("button", { name: "Open version 1" }).click();
  const migrateDialog = page.getByRole("dialog", {
    name: "Campaign is in an older format",
  });
  await expect(migrateDialog).toContainText("This campaign is in format 1.");
  await migrateDialog.getByRole("button", { name: "Cancel" }).click();

  await expect(migrateDialog).toHaveCount(0);
  await expect(toolbar).toContainText(`Campaign: ‘${openCampaign}’ v3`);
});

test("an older campaign can be saved as soon as it is migrated, as a new version in the current format", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  const oldCampaign = uniqueName("old-campaign");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: 1,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: oldCampaign,
      version: 1,
    },
    rooms: roomsInFormat1,
  });
  await signInToLocalSupabaseDb(page, tester);
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  await page
    .getByRole("button", { name: `Old versions of ${oldCampaign}` })
    .click();
  await page.getByRole("button", { name: "Open version 1" }).click();

  await page
    .getByRole("dialog", { name: "Campaign is in an older format" })
    .getByRole("button", { name: "Migrate the campaign to the current format" })
    .click();
  await expect(toolbar).toContainText(`Your campaign: ‘${oldCampaign}’ v1`);
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();

  await expect(
    toolbar.getByRole("button", { name: "Saved as version 2" }),
  ).toBeVisible();
  expect(
    await loadCampaignFixtureFromDb(localSupabaseDbClient(), {
      userId: tester.id,
      campaignName: oldCampaign,
    }),
  ).toEqual({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: oldCampaign,
      version: 2,
    },
    meta: { published: false },
    // without its own id:
    rooms: { skiHeadsMeetingRoom },
  } satisfies Campaign<string, DbCampaignLocator>);
});

test("reverting an older campaign undoes the edits since it was migrated, without asking to migrate it again", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const oldCampaign = uniqueName("old-campaign");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: 1,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: oldCampaign,
      version: 1,
    },
    rooms: roomsInFormat1,
  });
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();
  await page
    .getByRole("button", { name: `Old versions of ${oldCampaign}` })
    .click();
  await page.getByRole("button", { name: "Open version 1" }).click();
  const migrateDialog = page.getByRole("dialog", {
    name: "Campaign is in an older format",
  });
  await migrateDialog
    .getByRole("button", { name: "Migrate the campaign to the current format" })
    .click();
  const roomsOnMap = page.locator("[data-room-click]");
  await expect(roomsOnMap).toHaveCount(1);
  await clickMapRoomButton(page, "up", "add");
  await expect(roomsOnMap).toHaveCount(2);

  await page.getByRole("menuitem", { name: "Campaign" }).click();
  await page.getByRole("option", { name: "Revert to saved" }).click();

  await expect(roomsOnMap).toHaveCount(1);
  await expect(migrateDialog).toHaveCount(0);
});

test("a campaign the editor kept in local storage in v27 has to be migrated before it can be edited", async ({
  page,
}) => {
  await seedCapturedLocalStorage(page, editorLocalStorageFromV27);
  await page.goto("./");
  const migrateDialog = page.getByRole("dialog", {
    name: "Campaign is in an older format",
  });
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(migrateDialog).toContainText(
    "This campaign was saved before formats were recorded.",
  );
  await expect(toolbar).toHaveCount(0);

  await migrateDialog
    .getByRole("button", { name: "Migrate the campaign to the current format" })
    .click();

  await expect(toolbar).toContainText("Campaign: (untitled)");
  const roomsOnMap = page.locator("[data-room-click]");
  await expect(roomsOnMap).toHaveCount(1);
  await clickMapRoomButton(page, "up", "add");
  await expect(roomsOnMap).toHaveCount(2);
});
