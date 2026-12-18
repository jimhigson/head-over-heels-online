import { expect } from "@playwright/test";

import type { CampaignDirectory } from "../src/db/getAllUsersLatestCampaigns";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import {
  campaignRow,
  jsonResponse,
  mockSupabase,
  rpcErrorResponse,
} from "./testUtils/editorSupabaseMock";
import { callWebMcpTool, stubModelContext } from "./testUtils/editorWebMcp";
import { test } from "./testUtils/test";

const aliceUserId = "a11ce000-0000-4000-8000-000000000001";

test("the loadCampaign tool says when no user goes by the username", async ({
  page,
}) => {
  await stubModelContext(page);
  await mockSupabase(page, {
    rpc: {
      get_all_users_latest_campaigns: () =>
        jsonResponse({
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
        } satisfies CampaignDirectory),
    },
  });
  await page.goto("./");

  expect(
    await callWebMcpTool(page, "loadCampaign", {
      username: "bob",
      campaignName: "alices-campaign",
    }),
  ).toBe("no user named bob");
});

test("the loadCampaign tool loads the campaign of the one user going by the username", async ({
  page,
}) => {
  await stubModelContext(page);
  await mockSupabase(page, {
    rpc: {
      get_all_users_latest_campaigns: () =>
        jsonResponse({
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
        } satisfies CampaignDirectory),
      get_latest_campaign: async ({ p_user_id, p_campaign_name }) =>
        p_user_id === aliceUserId && p_campaign_name === "alices-campaign" ?
          jsonResponse(
            await campaignRow({
              locator: {
                userId: aliceUserId,
                campaignName: "alices-campaign",
                version: 2,
              },
              rooms: { skiHeadsMeetingRoom },
            }),
          )
        : rpcErrorResponse({ code: "P0002", message: "campaign not found" }),
      get_latest_campaign_version: () => jsonResponse(2),
      get_username: () => jsonResponse("alice"),
    },
  });
  await page.goto("./");

  expect(
    await callWebMcpTool(page, "loadCampaign", {
      username: "alice",
      campaignName: "alices-campaign",
    }),
  ).toEqual({
    loaded: {
      userId: aliceUserId,
      campaignName: "alices-campaign",
      version: 2,
    },
  });
});

test("the loadCampaign tool says when several users go by the username", async ({
  page,
}) => {
  const otherAnonUserId = "a11ce000-0000-4000-8000-000000000002";
  await stubModelContext(page);
  await mockSupabase(page, {
    rpc: {
      // users without a username are all listed as anon:
      get_all_users_latest_campaigns: () =>
        jsonResponse({
          [aliceUserId]: {
            user: { id: aliceUserId, username: "anon", isCurrentUser: false },
            campaigns: {
              "first-campaign": {
                name: "first-campaign",
                version: 1,
                created_at: "2026-11-01T12:00:00Z",
              },
            },
          },
          [otherAnonUserId]: {
            user: {
              id: otherAnonUserId,
              username: "anon",
              isCurrentUser: false,
            },
            campaigns: {
              "second-campaign": {
                name: "second-campaign",
                version: 1,
                created_at: "2026-11-02T12:00:00Z",
              },
            },
          },
        } satisfies CampaignDirectory),
    },
  });
  await page.goto("./");

  expect(
    await callWebMcpTool(page, "loadCampaign", {
      username: "anon",
      campaignName: "first-campaign",
    }),
  ).toBe("several users are named anon");
});
