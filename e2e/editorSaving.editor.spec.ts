import { expect } from "@playwright/test";

import { decompressCampaignObject } from "../src/db/compressCampaignObject";
import type { CampaignDirectory } from "../src/db/getAllUsersLatestCampaigns";
import type { DbCampaign } from "../src/model/modelTypes";
import { keys } from "../src/utils/entries";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import {
  campaignRow,
  fakeUser,
  jsonResponse,
  mockSupabase,
  networkFailure,
  rpcErrorResponse,
  storeSessionFor,
} from "./testUtils/editorSupabaseMock";
import { test } from "./testUtils/test";

const loggedInUser = fakeUser({
  id: "6f1d9c0e-3b7a-4c1e-9f55-0a2b3c4d5e6f",
  email: "tester@example.com",
});

test("saving an edited campaign saves it as the next version, flashing that version on the save button", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  let latestVersionInDb = 3;
  const supabase = await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_latest_campaign: async () =>
        jsonResponse(
          await campaignRow({
            locator: {
              userId: loggedInUser.id,
              campaignName: "my-campaign",
              version: latestVersionInDb,
            },
            rooms: { skiHeadsMeetingRoom },
          }),
        ),
      get_latest_campaign_version: () => jsonResponse(latestVersionInDb),
      save_campaign_version: () => jsonResponse(++latestVersionInDb),
    },
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignName: "my-campaign", campaignAuthorUserId: loggedInUser.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");

  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();

  await expect(
    toolbar.getByRole("button", { name: "Saved as version 4" }),
  ).toBeVisible();
  await expect(page.getByRole("menubar")).toContainText("‘my-campaign’ v4");
  const [{ p_data: savedData, ...savedArgs }] =
    supabase.rpcArgs.save_campaign_version;
  expect({
    ...savedArgs,
    savedRoomCount: keys(
      (await decompressCampaignObject<DbCampaign<string>>(savedData)).rooms,
    ).length,
  }).toEqual({
    p_name: "my-campaign",
    p_published: false,
    p_base_version: 3,
    p_force: false,
    // the starting room, and the one added:
    savedRoomCount: 2,
  });
});

test("saving a campaign never saved asks for a name, then saves it as version 1 of that name", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  const latestVersionsInDb = new Map<string, number>();
  const supabase = await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_all_users_latest_campaigns: () => jsonResponse({}),
      get_latest_campaign_version: ({ p_campaign_name }) =>
        jsonResponse(latestVersionsInDb.get(p_campaign_name) ?? 0),
      save_campaign_version({ p_name }) {
        const savedVersion = (latestVersionsInDb.get(p_name) ?? 0) + 1;
        latestVersionsInDb.set(p_name, savedVersion);
        return jsonResponse(savedVersion);
      },
    },
  });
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
    supabase.rpcArgs.save_campaign_version.map(
      ({ p_name, p_base_version, p_force }) => ({
        p_name,
        p_base_version,
        p_force,
      }),
    ),
  ).toEqual([
    // no base version to lease against: the db numbers it 1
    { p_name: "brand-new", p_base_version: undefined, p_force: false },
  ]);
});

test("after saving as a new name, the just-saved campaign is not flagged as out of date", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  const latestVersionsInDb = new Map<string, number>();
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_all_users_latest_campaigns: () => jsonResponse({}),
      get_latest_campaign_version: ({ p_campaign_name }) =>
        jsonResponse(latestVersionsInDb.get(p_campaign_name) ?? 0),
      save_campaign_version({ p_name }) {
        const savedVersion = (latestVersionsInDb.get(p_name) ?? 0) + 1;
        latestVersionsInDb.set(p_name, savedVersion);
        return jsonResponse(savedVersion);
      },
    },
  });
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
  await storeSessionFor(page, loggedInUser);
  const latestVersionsInDb = new Map([["existing", 6]]);
  const campaignDirectory: CampaignDirectory = {
    [loggedInUser.id]: {
      user: {
        id: loggedInUser.id,
        username: "e2e-tester",
        isCurrentUser: true,
      },
      campaigns: {
        existing: {
          name: "existing",
          version: 6,
          created_at: "2026-12-01T12:00:00Z",
        },
      },
    },
  };
  const supabase = await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_all_users_latest_campaigns: () => jsonResponse(campaignDirectory),
      get_latest_campaign_version: ({ p_campaign_name }) =>
        jsonResponse(latestVersionsInDb.get(p_campaign_name) ?? 0),
      save_campaign_version({ p_name }) {
        const savedVersion = (latestVersionsInDb.get(p_name) ?? 0) + 1;
        latestVersionsInDb.set(p_name, savedVersion);
        return jsonResponse(savedVersion);
      },
    },
  });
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
    supabase.rpcArgs.save_campaign_version.map(
      ({ p_name, p_base_version, p_force }) => ({
        p_name,
        p_base_version,
        p_force,
      }),
    ),
  ).toEqual([{ p_name: "existing", p_base_version: 6, p_force: false }]);
});

test("after saving over a name already saved, the just-saved campaign is not flagged as out of date", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  const latestVersionsInDb = new Map([["existing", 6]]);
  const campaignDirectory: CampaignDirectory = {
    [loggedInUser.id]: {
      user: {
        id: loggedInUser.id,
        username: "e2e-tester",
        isCurrentUser: true,
      },
      campaigns: {
        existing: {
          name: "existing",
          version: 6,
          created_at: "2026-12-01T12:00:00Z",
        },
      },
    },
  };
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_all_users_latest_campaigns: () => jsonResponse(campaignDirectory),
      get_latest_campaign_version: ({ p_campaign_name }) =>
        jsonResponse(latestVersionsInDb.get(p_campaign_name) ?? 0),
      save_campaign_version({ p_name }) {
        const savedVersion = (latestVersionsInDb.get(p_name) ?? 0) + 1;
        latestVersionsInDb.set(p_name, savedVersion);
        return jsonResponse(savedVersion);
      },
    },
  });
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
  await storeSessionFor(page, loggedInUser);
  let latestVersionInDb = 3;
  const supabase = await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_latest_campaign: async () =>
        jsonResponse(
          await campaignRow({
            locator: {
              userId: loggedInUser.id,
              campaignName: "my-campaign",
              version: latestVersionInDb,
            },
            rooms: { skiHeadsMeetingRoom },
          }),
        ),
      get_latest_campaign_version: () => jsonResponse(latestVersionInDb),
      save_campaign_version: ({ p_base_version, p_force }) =>
        p_force || p_base_version === latestVersionInDb ?
          jsonResponse(++latestVersionInDb)
        : rpcErrorResponse({
            code: "P0001",
            message: `stale_base_version: expected ${p_base_version}, found ${latestVersionInDb}`,
          }),
    },
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignName: "my-campaign", campaignAuthorUserId: loggedInUser.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  // saved elsewhere since this was loaded:
  latestVersionInDb = 5;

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
    supabase.rpcArgs.save_campaign_version.map(({ p_force }) => p_force),
  ).toEqual([false, true]);
});

test("a save conflicting with a newer version in the db can load that version instead", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  let latestVersionInDb = 3;
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_latest_campaign: async () =>
        jsonResponse(
          await campaignRow({
            locator: {
              userId: loggedInUser.id,
              campaignName: "my-campaign",
              version: latestVersionInDb,
            },
            rooms: { skiHeadsMeetingRoom },
          }),
        ),
      get_latest_campaign_version: () => jsonResponse(latestVersionInDb),
      save_campaign_version: ({ p_base_version }) =>
        rpcErrorResponse({
          code: "P0001",
          message: `stale_base_version: expected ${p_base_version}, found ${latestVersionInDb}`,
        }),
    },
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignName: "my-campaign", campaignAuthorUserId: loggedInUser.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  // saved elsewhere since this was loaded:
  latestVersionInDb = 5;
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

test("a save that can’t reach the server fails, and can be retried", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  let latestVersionInDb = 3;
  const supabase = await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_latest_campaign: async () =>
        jsonResponse(
          await campaignRow({
            locator: {
              userId: loggedInUser.id,
              campaignName: "my-campaign",
              version: latestVersionInDb,
            },
            rooms: { skiHeadsMeetingRoom },
          }),
        ),
      get_latest_campaign_version: () => jsonResponse(latestVersionInDb),
      save_campaign_version: () => networkFailure,
    },
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignName: "my-campaign", campaignAuthorUserId: loggedInUser.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  await toolbar.getByRole("button", { name: "Save", exact: true }).click();
  const retryButton = page
    .getByRole("dialog", { name: "Save failed" })
    .getByRole("button", { name: "Retry the save" });
  await expect(retryButton).toBeVisible();

  supabase.rpc.save_campaign_version = () => jsonResponse(++latestVersionInDb);
  await retryButton.click();

  await expect(
    toolbar.getByRole("button", { name: "Saved as version 4" }),
  ).toBeVisible();
});

test("a save whose session the auth server no longer accepts says to log in, and saves nothing", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  const supabase = await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_latest_campaign: async () =>
        jsonResponse(
          await campaignRow({
            locator: {
              userId: loggedInUser.id,
              campaignName: "my-campaign",
              version: 3,
            },
            rooms: { skiHeadsMeetingRoom },
          }),
        ),
      get_latest_campaign_version: () => jsonResponse(3),
      save_campaign_version: () => jsonResponse(4),
    },
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignName: "my-campaign", campaignAuthorUserId: loggedInUser.id })}`,
  );
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v3");
  await toolbar.getByRole("button", { name: "Add room", exact: true }).click();
  supabase.authUser = () =>
    jsonResponse({ code: 401, error_code: "bad_jwt", msg: "invalid JWT" }, 401);

  await toolbar.getByRole("button", { name: "Save", exact: true }).click();

  await expect(page.getByRole("dialog", { name: "Save failed" })).toContainText(
    "You are not signed in - log in and try again.",
  );
  expect(supabase.rpcArgs.save_campaign_version).toEqual([]);
});
