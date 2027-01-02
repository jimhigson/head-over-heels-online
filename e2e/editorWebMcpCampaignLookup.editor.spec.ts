import { expect } from "@playwright/test";

import {
  campaignFormatVersion,
  type DbCampaignLocator,
} from "../src/model/modelTypes";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import { callWebMcpTool, stubModelContext } from "./testUtils/editorWebMcp";
import {
  createAnonLocalSupabaseDbUser,
  createLocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
  uniqueName,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

test("the loadCampaign tool says when no user goes by the username", async ({
  page,
}) => {
  const nobody = uniqueName("bob");
  await stubModelContext(page);
  await page.goto("./");

  expect(
    await callWebMcpTool(page, "loadCampaign", {
      username: nobody,
      campaignName: "bobs-campaign",
    }),
  ).toBe(`no user named ${nobody}`);
});

test("the loadCampaign tool loads the campaign of the one user going by the username", async ({
  page,
}) => {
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
  await stubModelContext(page);
  await page.goto("./");

  expect(
    await callWebMcpTool(page, "loadCampaign", {
      username: alice.username,
      campaignName: "alices-campaign",
    }),
  ).toEqual({
    loaded: {
      type: "db",
      userId: alice.id,
      campaignName: "alices-campaign",
      version: 2,
    },
  } satisfies { loaded: DbCampaignLocator });
});

test("the loadCampaign tool says when several users go by the username", async ({
  page,
}) => {
  // users without a username are all listed as anon:
  for (const campaignName of ["first-campaign", "second-campaign"]) {
    const anonUser = await createAnonLocalSupabaseDbUser();
    await saveCampaignToLocalSupabaseDb({
      formatVersion: campaignFormatVersion,
      locator: { type: "db", userId: anonUser.id, campaignName, version: 1 },
      rooms: { skiHeadsMeetingRoom },
    });
  }
  await stubModelContext(page);
  await page.goto("./");

  expect(
    await callWebMcpTool(page, "loadCampaign", {
      username: "anon",
      campaignName: "first-campaign",
    }),
  ).toBe("several users are named anon");
});
