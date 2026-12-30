import { expect } from "@playwright/test";

import { loadCampaignFixtureFromDb } from "../src/_testUtils/loadCampaignFixtureFromDb";
import { getLatestCampaignVersionNumber } from "../src/db/campaign";
import { campaignFormatVersion } from "../src/model/modelTypes";
import { keys } from "../src/utils/entries";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import {
  answerFromEarlierRoutes,
  answerUnreachable,
} from "./testUtils/holdHttp";
import {
  answerSupabaseRpc,
  waitForSupabaseRpcAnswer,
} from "./testUtils/holdSupabaseRpc";
import {
  createLocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import {
  endLocalSupabaseDbSession,
  localSupabaseDbClient,
  sessionStorageKey,
  signInToLocalSupabaseDb,
} from "./testUtils/localSupabaseDb/localSupabaseDbClient";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

test("saving an edited campaign saves it as the next version, flashing that version on the save button", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: "my-campaign",
      version: 3,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "my-campaign", campaignAuthorUserId: tester.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");

  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();

  await expect(
    toolbar.getByRole("button", { name: "Saved as version 4" }),
  ).toBeVisible();
  await expect(page.getByRole("menubar")).toContainText("‘my-campaign’ v4");
  const {
    locator: { version },
    meta,
    formatVersion,
    rooms,
  } = await loadCampaignFixtureFromDb(localSupabaseDbClient(), {
    userId: tester.id,
    campaignName: "my-campaign",
  });
  expect({
    version,
    published: meta?.published,
    formatVersion,
    savedRoomCount: keys(rooms).length,
  }).toEqual({
    version: 4,
    published: false,
    formatVersion: campaignFormatVersion,
    // the starting room, and the one added:
    savedRoomCount: 2,
  });
});

test("saving a campaign never saved asks for a name, then saves it as version 1 of that name", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await signInToLocalSupabaseDb(page, tester);
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();

  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const saveAsDialog = page.getByRole("dialog", { name: "Save campaign as" });
  await saveAsDialog
    .getByRole("textbox", { name: "Campaign name" })
    .fill("brand-new");
  await saveAsDialog.getByRole("button", { name: "Save campaign" }).click();

  await expect(
    toolbar.getByRole("button", { name: "Saved as version 1" }),
  ).toBeVisible();
  await expect(toolbar).toContainText("Your campaign: ‘brand-new’ v1");
  expect(
    await getLatestCampaignVersionNumber(localSupabaseDbClient(), {
      userId: tester.id,
      campaignName: "brand-new",
    }),
  ).toBe(1);
});

test("after saving as a new name, the just-saved campaign is not flagged as out of date", async ({
  page,
}) => {
  await signInToLocalSupabaseDb(
    page,
    await createLocalSupabaseDbUser("tester"),
  );
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const saveAsDialog = page.getByRole("dialog", { name: "Save campaign as" });
  await saveAsDialog
    .getByRole("textbox", { name: "Campaign name" })
    .fill("brand-new");
  await saveAsDialog.getByRole("button", { name: "Save campaign" }).click();
  await expect(toolbar).toContainText("Your campaign: ‘brand-new’ v1");

  await expect(toolbar.getByText(/v\d+ latest/)).toHaveCount(0);
  await expect(
    page.getByRole("dialog", {
      name: "A newer version exists in the database",
    }),
  ).toHaveCount(0);
});

test("saving as a name already saved asks first, then stacks a new version on it", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: "existing",
      version: 6,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const saveAsDialog = page.getByRole("dialog", { name: "Save campaign as" });

  await saveAsDialog
    .getByRole("button", { name: "Use campaign name existing" })
    .click();
  await saveAsDialog.getByRole("button", { name: "Save campaign" }).click();
  const confirmDialog = page.getByRole("dialog", {
    name: "Campaign already exists",
  });
  await expect(confirmDialog).toContainText(
    "You already have a campaign called ‘existing’ at v6.",
  );
  await confirmDialog
    .getByRole("button", {
      name: "Save a new version over the existing campaign",
    })
    .click();

  await expect(
    toolbar.getByRole("button", { name: "Saved as version 7" }),
  ).toBeVisible();
  expect(
    await getLatestCampaignVersionNumber(localSupabaseDbClient(), {
      userId: tester.id,
      campaignName: "existing",
    }),
  ).toBe(7);
});

test("after saving over a name already saved, the just-saved campaign is not flagged as out of date", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: "existing",
      version: 6,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const saveAsDialog = page.getByRole("dialog", { name: "Save campaign as" });
  await saveAsDialog
    .getByRole("button", { name: "Use campaign name existing" })
    .click();
  await saveAsDialog.getByRole("button", { name: "Save campaign" }).click();
  await page
    .getByRole("dialog", { name: "Campaign already exists" })
    .getByRole("button", {
      name: "Save a new version over the existing campaign",
    })
    .click();
  await expect(toolbar).toContainText("Your campaign: ‘existing’ v7");

  await expect(toolbar.getByText(/v\d+ latest/)).toHaveCount(0);
  await expect(
    page.getByRole("dialog", {
      name: "A newer version exists in the database",
    }),
  ).toHaveCount(0);
});

test("a save conflicting with a newer version in the db can be forced, after confirming", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: "my-campaign",
      version: 3,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  const versionChecked = waitForSupabaseRpcAnswer(
    page,
    "get_latest_campaign_version",
  );
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "my-campaign", campaignAuthorUserId: tester.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await versionChecked;
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  // saved elsewhere since this was loaded:
  for (const version of [4, 5]) {
    await saveCampaignToLocalSupabaseDb({
      formatVersion: campaignFormatVersion,
      locator: {
        type: "db",
        userId: tester.id,
        campaignName: "my-campaign",
        version,
      },
      rooms: { skiHeadsMeetingRoom },
    });
  }

  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const saveFailedDialog = page.getByRole("dialog", { name: "Save failed" });
  await expect(saveFailedDialog).toContainText(
    "There's already a newer version than the one you’re trying to save (v5)",
  );
  const forceSaveButton = saveFailedDialog.getByRole("button", {
    name: "Force save, overwriting newer work",
  });
  await forceSaveButton.click();
  await expect(forceSaveButton).toHaveText("Click again to confirm overwrite");
  await forceSaveButton.click();

  await expect(
    toolbar.getByRole("button", { name: "Saved as version 6" }),
  ).toBeVisible();
  expect(
    await getLatestCampaignVersionNumber(localSupabaseDbClient(), {
      userId: tester.id,
      campaignName: "my-campaign",
    }),
  ).toBe(6);
});

test("a save conflicting with a newer version in the db can load that version instead", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: "my-campaign",
      version: 3,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  const versionChecked = waitForSupabaseRpcAnswer(
    page,
    "get_latest_campaign_version",
  );
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "my-campaign", campaignAuthorUserId: tester.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await versionChecked;
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  // saved elsewhere since this was loaded:
  for (const version of [4, 5]) {
    await saveCampaignToLocalSupabaseDb({
      formatVersion: campaignFormatVersion,
      locator: {
        type: "db",
        userId: tester.id,
        campaignName: "my-campaign",
        version,
      },
      rooms: { skiHeadsMeetingRoom },
    });
  }
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();

  await page
    .getByRole("dialog", { name: "Save failed" })
    .getByRole("button", {
      name: "Load the latest version, discarding my changes",
    })
    .click();

  // the newer version, with no changes of ours on it:
  await expect(page.getByRole("menubar")).toContainText("‘my-campaign’ v5");
  await expect(page.getByRole("menubar")).not.toContainText(
    "‘my-campaign’ v5*",
  );
});

test("a save that can't reach the server fails, and can be retried", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: "my-campaign",
      version: 3,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  let supabaseDbReachable = false;
  await answerSupabaseRpc(page, "save_campaign_version", (route) =>
    (supabaseDbReachable ? answerFromEarlierRoutes : answerUnreachable)(route),
  );
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "my-campaign", campaignAuthorUserId: tester.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const retryButton = page
    .getByRole("dialog", { name: "Save failed" })
    .getByRole("button", { name: "Retry the save" });
  await expect(retryButton).toBeVisible();

  supabaseDbReachable = true;
  await retryButton.click();

  await expect(
    toolbar.getByRole("button", { name: "Saved as version 4" }),
  ).toBeVisible();
});

test("saving with an expired login says to log in again, saves nothing, and shows the user as logged out", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: "my-campaign",
      version: 3,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  const session = await signInToLocalSupabaseDb(page, tester);
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "my-campaign", campaignAuthorUserId: tester.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  // so the login can't be renewed once it expires:
  await endLocalSupabaseDbSession(session);

  // the login expires just as save is clicked - both in one step, or the page
  // could notice first, and make save unavailable:
  await toolbar
    .getByRole("button", { name: "Save", exact: true })
    .evaluate((saveButton: HTMLButtonElement, storageKey) => {
      const storedSession = JSON.parse(localStorage.getItem(storageKey)!);
      localStorage.setItem(
        storageKey,
        JSON.stringify({ ...storedSession, expires_at: 1 }),
      );
      saveButton.click();
    }, sessionStorageKey);

  await expect(page.getByRole("dialog", { name: "Save failed" })).toContainText(
    "You are not signed in - log in and try again.",
  );
  await expect(toolbar).toContainText("Not logged in");
  expect(
    await getLatestCampaignVersionNumber(localSupabaseDbClient(), {
      userId: tester.id,
      campaignName: "my-campaign",
    }),
  ).toBe(3);
});

test("saving someone else's campaign saves a copy of the same name under your own user", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  const alice = await createLocalSupabaseDbUser("alice");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: "alices-campaign",
      version: 2,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "alices-campaign", campaignAuthorUserId: alice.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText(
    `Campaign: ‘alices-campaign’ v2 by ${alice.username}`,
  );

  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();

  await expect(toolbar).toContainText("Your campaign: ‘alices-campaign’ v1");
  expect({
    mine: await getLatestCampaignVersionNumber(localSupabaseDbClient(), {
      userId: tester.id,
      campaignName: "alices-campaign",
    }),
    alices: await getLatestCampaignVersionNumber(localSupabaseDbClient(), {
      userId: alice.id,
      campaignName: "alices-campaign",
    }),
  }).toEqual({
    // a new campaign of the user's own:
    mine: 1,
    // and alice's as she left it:
    alices: 2,
  });
});

test("a save of someone else's campaign that can't reach the server can be retried", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  const alice = await createLocalSupabaseDbUser("alice");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: "alices-campaign",
      version: 2,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  let supabaseDbReachable = false;
  await answerSupabaseRpc(page, "save_campaign_version", (route) =>
    (supabaseDbReachable ? answerFromEarlierRoutes : answerUnreachable)(route),
  );
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "alices-campaign", campaignAuthorUserId: alice.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  const alicesCampaign = `Campaign: ‘alices-campaign’ v2 by ${alice.username}`;
  await expect(toolbar).toContainText(alicesCampaign);
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const retryButton = page
    .getByRole("dialog", { name: "Save failed" })
    .getByRole("button", { name: "Retry the save" });
  await expect(retryButton).toBeVisible();

  supabaseDbReachable = true;
  await retryButton.click();

  await expect(toolbar).toContainText("Your campaign: ‘alices-campaign’ v1");
});

test("a save as a new name that can't reach the server is retried as that name", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await saveCampaignToLocalSupabaseDb({
    formatVersion: campaignFormatVersion,
    locator: {
      type: "db",
      userId: tester.id,
      campaignName: "my-campaign",
      version: 3,
    },
    rooms: { skiHeadsMeetingRoom },
  });
  await signInToLocalSupabaseDb(page, tester);
  let supabaseDbReachable = false;
  await answerSupabaseRpc(page, "save_campaign_version", (route) =>
    (supabaseDbReachable ? answerFromEarlierRoutes : answerUnreachable)(route),
  );
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "my-campaign", campaignAuthorUserId: tester.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await page.getByRole("menuitem", { name: "Campaign" }).click();
  await page.locator('[role="option"][data-value="Save as…"]').click();
  const saveAsDialog = page.getByRole("dialog", { name: "Save campaign as" });
  await saveAsDialog
    .getByRole("textbox", { name: "Campaign name" })
    .fill("brand-new");
  await saveAsDialog.getByRole("button", { name: "Save campaign" }).click();
  const retryButton = page
    .getByRole("dialog", { name: "Save failed" })
    .getByRole("button", { name: "Retry the save" });
  await expect(retryButton).toBeVisible();

  supabaseDbReachable = true;
  await retryButton.click();

  await expect(toolbar).toContainText("Your campaign: ‘brand-new’ v1");
});
