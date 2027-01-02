import { expect } from "@playwright/test";

import { campaignFormatVersion } from "../src/model/modelTypes";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import { clickMapRoomButton } from "./testUtils/editorInteractions";
import { answerUnreachable } from "./testUtils/holdHttp";
import { answerSupabaseRpc } from "./testUtils/holdSupabaseRpc";
import {
  createLocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
  uniqueName,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import { signInToLocalSupabaseDb } from "./testUtils/localSupabaseDb/localSupabaseDbClient";
import { test } from "./testUtils/test";

test.use({
  useLocalSupabaseDb: true,
  // the table gives the user's local time, as their locale writes it:
  timezoneId: "Europe/London",
  locale: "de-DE",
});

test("a campaign's history lists its versions, newest first, with how long ago each was saved, if it was published, and its format - green if it is this editor's", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  // saved out of order, so the order listed is the db's:
  for (const { version, formatVersion, published, savedAt } of [
    {
      version: 3,
      formatVersion: campaignFormatVersion,
      published: true,
      savedAt: "2026-07-03T09:05:00Z",
    },
    {
      version: 1,
      formatVersion: null,
      published: false,
      savedAt: "2025-01-01T12:00:00Z",
    },
    {
      version: 4,
      formatVersion: campaignFormatVersion + 1,
      published: false,
      savedAt: "2026-12-04T23:59:00Z",
    },
    {
      version: 2,
      formatVersion: campaignFormatVersion - 1,
      published: true,
      savedAt: "2026-02-02T08:30:00Z",
    },
  ]) {
    await saveCampaignToLocalSupabaseDb(
      {
        formatVersion,
        locator: { type: "db", userId: alice.id, campaignName, version },
        meta: { published },
        rooms: { skiHeadsMeetingRoom },
      },
      { savedAt: new Date(savedAt) },
    );
  }
  await page.clock.setFixedTime("2026-12-07T23:59:00Z");
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();

  await page
    .getByRole("button", { name: `Old versions of ${campaignName}` })
    .click();

  const history = page.getByRole("table", {
    name: `Versions of ${campaignName}`,
  });
  await expect(page.getByRole("dialog")).toContainText(
    "There have been 4 versions over the last 2 years.",
  );
  await expect(history.getByRole("columnheader")).toHaveText([
    "Version",
    "Saved",
    "Published",
    "Format",
  ]);
  await expect(history.getByRole("cell")).toHaveText([
    ...["4", "3 days ago", "no", `${campaignFormatVersion + 1}`],
    ...["3", "5 months ago", "yes", `${campaignFormatVersion}`],
    ...["2", "10 months ago", "yes", `${campaignFormatVersion - 1}`],
    ...["1", "2 years ago", "no", "none"],
  ]);
  await expect(history.locator("td.text-moss")).toHaveText([
    `${campaignFormatVersion}`,
  ]);
});

test("clicking when a version was saved switches between how long ago it was and its date, and escape still closes the dialog", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  for (const { version, savedAt } of [
    { version: 1, savedAt: "2026-07-03T09:05:00Z" },
    { version: 2, savedAt: "2026-12-04T23:59:00Z" },
  ]) {
    await saveCampaignToLocalSupabaseDb(
      {
        formatVersion: campaignFormatVersion,
        locator: { type: "db", userId: alice.id, campaignName, version },
        rooms: { skiHeadsMeetingRoom },
      },
      { savedAt: new Date(savedAt) },
    );
  }
  await page.clock.setFixedTime("2026-12-07T23:59:00Z");
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();
  await page
    .getByRole("button", { name: `Old versions of ${campaignName}` })
    .click();

  const savedTimes = page.getByRole("table").locator("time");
  await page.getByRole("button", { name: "5 months ago" }).click();
  await expect(savedTimes).toHaveText(["3 days ago", "03.07.2026, 10:05"]);

  await page.getByRole("button", { name: "03.07.2026, 10:05" }).click();
  await expect(savedTimes).toHaveText(["3 days ago", "5 months ago"]);

  await page.keyboard.press("Escape");

  await expect(page.getByRole("dialog", { name: "Open campaign" })).toHaveCount(
    0,
  );
});

test("the back button goes from a campaign's history back to the list", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: { type: "db", userId: alice.id, campaignName, version: 1 },
    rooms: { skiHeadsMeetingRoom },
  });
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();
  const campaignButton = page.getByRole("button", {
    name: campaignName,
    exact: true,
  });
  await page
    .getByRole("button", { name: `Old versions of ${campaignName}` })
    .click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(campaignButton).toHaveCount(0);

  await page.getByRole("button", { name: "< Back", exact: true }).click();

  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(campaignButton).toBeVisible();
});

test("escape closes the open dialog from a campaign's history", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: { type: "db", userId: alice.id, campaignName, version: 1 },
    rooms: { skiHeadsMeetingRoom },
  });
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();
  await page
    .getByRole("button", { name: `Old versions of ${campaignName}` })
    .click();
  await expect(page.getByRole("table")).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(page.getByRole("dialog", { name: "Open campaign" })).toHaveCount(
    0,
  );
});

test("a campaign's history, opened again, has a version saved since", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: { type: "db", userId: alice.id, campaignName, version: 1 },
    rooms: { skiHeadsMeetingRoom },
  });
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();
  const historyButton = page.getByRole("button", {
    name: `Old versions of ${campaignName}`,
  });
  const versionsListed = page.getByRole("table").locator("tbody tr");
  await historyButton.click();
  await expect(versionsListed).toHaveCount(1);
  await page.getByRole("button", { name: "< Back", exact: true }).click();
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: { type: "db", userId: alice.id, campaignName, version: 2 },
    rooms: { skiHeadsMeetingRoom },
  });

  await historyButton.click();

  await expect(versionsListed).toHaveCount(2);
});

test("a campaign's history says when it can't be fetched", async ({ page }) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: { type: "db", userId: alice.id, campaignName, version: 1 },
    rooms: { skiHeadsMeetingRoom },
  });
  await answerSupabaseRpc(page, "get_campaign_versions", answerUnreachable);
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();

  await page
    .getByRole("button", { name: `Old versions of ${campaignName}` })
    .click();

  await expect(
    page.getByRole("dialog", { name: "Open campaign" }),
  ).toContainText("Could not reach the database");
});

test("any version in a campaign's history can be opened, without a warning that there are newer ones", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  for (const version of [1, 2, 3]) {
    await saveCampaignToLocalSupabaseDb({
      formatVersion: campaignFormatVersion,
      locator: { type: "db", userId: alice.id, campaignName, version },
      rooms: { skiHeadsMeetingRoom },
    });
  }
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  await page
    .getByRole("button", { name: `Old versions of ${campaignName}` })
    .click();

  await page.getByRole("button", { name: "Open version 2" }).click();

  await expect(toolbar).toContainText(`Campaign: ‘${campaignName}’ v2`);
  // the editor has found out that there is a newer version:
  await expect(toolbar).toContainText("v3 latest");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a campaign opens at its latest version in the editor's format, not at a later version in another", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  for (const { version, formatVersion } of [
    { version: 1, formatVersion: campaignFormatVersion },
    { version: 2, formatVersion: campaignFormatVersion },
    { version: 3, formatVersion: campaignFormatVersion - 1 },
  ]) {
    await saveCampaignToLocalSupabaseDb({
      formatVersion,
      locator: { type: "db", userId: alice.id, campaignName, version },
      rooms: { skiHeadsMeetingRoom },
    });
  }
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();

  await page.getByRole("button", { name: campaignName, exact: true }).click();

  await expect(toolbar).toContainText(`Campaign: ‘${campaignName}’ v2`);
});

test("opening a campaign with no version in the editor's format says to use its old versions", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const campaignName = uniqueName("castle");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion - 1,
    locator: { type: "db", userId: alice.id, campaignName, version: 1 },
    rooms: { skiHeadsMeetingRoom },
  });
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();

  await page.getByRole("button", { name: campaignName, exact: true }).click();

  await expect(page.getByRole("dialog", { name: "Load failed" })).toContainText(
    "Use ‘old versions’ in the list of campaigns to choose which to open.",
  );
});

test("after saving, editing and saving again, the first save can be opened from the campaign's history", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  const campaignName = uniqueName("castle");
  await signInToLocalSupabaseDb(page, tester);
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();
  const roomsOnMap = page.locator("[data-room-click]");
  await expect(roomsOnMap).toHaveCount(1);

  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const saveAsDialog = page.getByRole("dialog", { name: "Save campaign as" });
  await saveAsDialog
    .getByRole("textbox", { name: "Campaign name" })
    .fill(campaignName);
  await saveAsDialog.getByRole("button", { name: "Save campaign" }).click();
  await expect(toolbar).toContainText(`Your campaign: ‘${campaignName}’ v1`);

  await clickMapRoomButton(page, "up", "add");
  await expect(roomsOnMap).toHaveCount(2);
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  await expect(toolbar).toContainText(`Your campaign: ‘${campaignName}’ v2`);

  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  await page
    .getByRole("button", { name: `Old versions of ${campaignName}` })
    .click();
  await page.getByRole("button", { name: "Open version 1" }).click();

  await expect(toolbar).toContainText(`Your campaign: ‘${campaignName}’ v1`);
  await expect(roomsOnMap).toHaveCount(1);
});
