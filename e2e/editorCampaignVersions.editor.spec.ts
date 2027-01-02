import { expect } from "@playwright/test";

import { campaignFormatVersion } from "../src/model/modelTypes";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import { answerFromEarlierRoutes } from "./testUtils/holdHttp";
import {
  holdSupabaseRpc,
  waitForSupabaseRpcAnswer,
} from "./testUtils/holdSupabaseRpc";
import {
  createLocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import { signInToLocalSupabaseDb } from "./testUtils/localSupabaseDb/localSupabaseDbClient";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

test("when the db has a newer version of the campaign being edited, the editor warns, and keeps flagging it after the warning is dismissed", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await signInToLocalSupabaseDb(page, tester);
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
  const versionChecks = await holdSupabaseRpc(
    page,
    "get_latest_campaign_version",
  );
  const loaded = waitForSupabaseRpcAnswer(page, "get_latest_campaign");
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "my-campaign", campaignAuthorUserId: tester.id })}`,
  );
  await loaded;
  await versionChecks.firstCallHeld;
  // saved twice elsewhere, just after this load:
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
  versionChecks.release(answerFromEarlierRoutes);
  const staleDialog = page.getByRole("dialog", {
    name: "A newer version exists in the database",
  });
  await expect(staleDialog).toContainText(
    "A newer version of this campaign (v5) is in the database — you are editing v3.",
  );

  await staleDialog
    .getByRole("button", { name: "Keep editing this version" })
    .click();

  await expect(staleDialog).toHaveCount(0);
  await expect(page.getByRole("group", { name: "toolbar" })).toContainText(
    "Your campaign: ‘my-campaign’ v3 v5 latest",
  );
});

test("loading the latest from the newer-version warning opens that version", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await signInToLocalSupabaseDb(page, tester);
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
  const versionChecks = await holdSupabaseRpc(
    page,
    "get_latest_campaign_version",
  );
  const loaded = waitForSupabaseRpcAnswer(page, "get_latest_campaign");
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "my-campaign", campaignAuthorUserId: tester.id })}`,
  );
  await loaded;
  await versionChecks.firstCallHeld;
  // saved twice elsewhere, just after the first load:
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
  versionChecks.release(answerFromEarlierRoutes);
  const staleDialog = page.getByRole("dialog", {
    name: "A newer version exists in the database",
  });

  await staleDialog
    .getByRole("button", { name: "Load the latest version" })
    .click();

  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v5");
  await expect(toolbar.getByText(/v\d+ latest/)).toHaveCount(0);
});

test("a campaign owned by someone else shows its owner's username", async ({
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
  await page.goto(
    `./?${new URLSearchParams({ campaignType: "db", campaignName: "alices-campaign", campaignAuthorUserId: alice.id })}`,
  );

  await expect(page.getByRole("group", { name: "toolbar" })).toContainText(
    `Campaign: ‘alices-campaign’ v2 by ${alice.username}`,
  );
});
