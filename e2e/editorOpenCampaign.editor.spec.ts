import { expect } from "@playwright/test";

import type { CampaignDirectory } from "../src/db/getAllUsersLatestCampaigns";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import {
  campaignRow,
  fakeUser,
  jsonResponse,
  mockSupabase,
  networkFailure,
  storeSessionFor,
} from "./testUtils/editorSupabaseMock";
import { test } from "./testUtils/test";

const loggedInUser = fakeUser({
  id: "6f1d9c0e-3b7a-4c1e-9f55-0a2b3c4d5e6f",
  email: "tester@example.com",
});

const aliceUserId = "a11ce000-0000-4000-8000-000000000001";

test("the open dialog shows it is loading until the campaign list arrives, then lists your campaigns, the community’s, and the original", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  const { promise: campaignListAnswers, resolve: answerCampaignList } =
    Promise.withResolvers<void>();
  const campaignDirectory: CampaignDirectory = {
    [loggedInUser.id]: {
      user: {
        id: loggedInUser.id,
        username: "e2e-tester",
        isCurrentUser: true,
      },
      campaigns: {
        "my-campaign": {
          name: "my-campaign",
          version: 3,
          created_at: "2026-12-01T12:00:00Z",
        },
      },
    },
    [aliceUserId]: {
      user: { id: aliceUserId, username: "alice", isCurrentUser: false },
      campaigns: {
        "alices-campaign": {
          name: "alices-campaign",
          version: 2,
          created_at: "2026-11-01T12:00:00Z",
        },
      },
    },
  };
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      async get_all_users_latest_campaigns() {
        await campaignListAnswers;
        return jsonResponse(campaignDirectory);
      },
    },
  });
  await page.goto("./");
  await page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true })
    .click();
  const openDialog = page.getByRole("dialog", { name: "Open campaign" });
  await expect(
    openDialog.getByRole("status", { name: "Loading" }),
  ).toBeVisible();

  answerCampaignList();

  await expect(openDialog.getByRole("status", { name: "Loading" })).toHaveCount(
    0,
  );
  await expect(
    openDialog
      .getByRole("button")
      .filter({ hasNotText: /^(Create New|Cancel)$/ }),
  ).toHaveText(["my-campaign", "alices-campaign", "original"]);
  await expect(openDialog).toContainText(
    /Your Campaigns.*Community Campaigns.*alice.*Original Remastered/,
  );
});

test("when the campaign list can’t be fetched, the open dialog says so, and still offers the original", async ({
  page,
}) => {
  await mockSupabase(page, {
    rpc: { get_all_users_latest_campaigns: () => networkFailure },
  });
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

test("reopening the open dialog later lists a campaign saved since it last opened", async ({
  page,
}) => {
  // the list is only fetched afresh once it is a couple of seconds old:
  await page.clock.install();
  let campaignNameInDb = "first-campaign";
  await mockSupabase(page, {
    rpc: {
      get_all_users_latest_campaigns: () =>
        jsonResponse({
          [aliceUserId]: {
            user: { id: aliceUserId, username: "alice", isCurrentUser: false },
            campaigns: {
              [campaignNameInDb]: {
                name: campaignNameInDb,
                version: 1,
                created_at: "2026-11-01T12:00:00Z",
              },
            },
          },
        } satisfies CampaignDirectory),
    },
  });
  await page.goto("./");
  const openButton = page
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Open…", exact: true });
  const openDialog = page.getByRole("dialog", { name: "Open campaign" });
  await openButton.click();
  await expect(
    openDialog.getByRole("button", { name: "first-campaign", exact: true }),
  ).toBeVisible();
  await openDialog.getByRole("button", { name: "Cancel" }).click();
  await expect(openDialog).toHaveCount(0);
  // alice saves another campaign while the dialog is closed:
  campaignNameInDb = "second-campaign";
  await page.clock.fastForward(2_000);

  await openButton.click();

  await expect(
    openDialog.getByRole("button", { name: "second-campaign", exact: true }),
  ).toBeVisible();
});

test("choosing a campaign closes the open dialog and shows it is loading until the campaign arrives, then opens it", async ({
  page,
}) => {
  const { promise: campaignAnswers, resolve: answerCampaign } =
    Promise.withResolvers<void>();
  const campaignDirectory: CampaignDirectory = {
    [aliceUserId]: {
      user: { id: aliceUserId, username: "alice", isCurrentUser: false },
      campaigns: {
        "alices-campaign": {
          name: "alices-campaign",
          version: 2,
          created_at: "2026-11-01T12:00:00Z",
        },
      },
    },
  };
  await mockSupabase(page, {
    rpc: {
      get_all_users_latest_campaigns: () => jsonResponse(campaignDirectory),
      get_username: () => jsonResponse("alice"),
      get_latest_campaign_version: () => jsonResponse(2),
      async get_latest_campaign() {
        await campaignAnswers;
        return jsonResponse(
          await campaignRow({
            locator: {
              userId: aliceUserId,
              campaignName: "alices-campaign",
              version: 2,
            },
            rooms: { skiHeadsMeetingRoom },
          }),
        );
      },
    },
  });
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  const openDialog = page.getByRole("dialog", { name: "Open campaign" });
  await openDialog
    .getByRole("button", { name: "alices-campaign", exact: true })
    .click();
  await expect(openDialog).toHaveCount(0);
  await expect(page.getByText("Loading campaign...")).toBeVisible();

  answerCampaign();

  await expect(page.getByText("Loading campaign...")).toHaveCount(0);
  await expect(toolbar).toContainText("Campaign: ‘alices-campaign’ v2");
});

test("a campaign that fails to load leaves the editor as it was", async ({
  page,
}) => {
  const { promise: campaignAnswers, resolve: answerCampaign } =
    Promise.withResolvers<void>();
  const campaignDirectory: CampaignDirectory = {
    [aliceUserId]: {
      user: { id: aliceUserId, username: "alice", isCurrentUser: false },
      campaigns: {
        "alices-campaign": {
          name: "alices-campaign",
          version: 2,
          created_at: "2026-11-01T12:00:00Z",
        },
      },
    },
  };
  await mockSupabase(page, {
    rpc: {
      get_all_users_latest_campaigns: () => jsonResponse(campaignDirectory),
      async get_latest_campaign() {
        await campaignAnswers;
        return networkFailure;
      },
    },
  });
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Open campaign" })
    .getByRole("button", { name: "alices-campaign", exact: true })
    .click();
  await expect(page.getByText("Loading campaign...")).toBeVisible();

  answerCampaign();

  await expect(page.getByText("Loading campaign...")).toHaveCount(0);
  await expect(toolbar).toContainText("Campaign: (untitled)");
});
