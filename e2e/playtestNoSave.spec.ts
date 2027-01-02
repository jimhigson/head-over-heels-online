import { expect, type Page } from "@playwright/test";

import { loadCampaignFixtureFromDb } from "../src/_testUtils/loadCampaignFixtureFromDb";
import { makeDataCampaignLocator } from "../src/columnar/makeDataCampaignLocator";
import { postgrestDbClient } from "../src/db/postgrestDbClient";
import { jimAtBlockstackingUserId } from "../src/gameInfo";
import { typedURLSearchParams } from "../src/options/queryParams";
import { setCampaignSearchParams } from "../src/options/setCampaignSearchParams";
import { dispatchKeyPress } from "./testUtils/gameInteractions";
import {
  getCurrentCharacter,
  snapshotE2eCursor,
  waitForCharacterToChangeFrom,
  waitForGameState,
} from "./testUtils/gameStateQueries";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

const getSavedGames = (page: Page) =>
  page.evaluate(() => {
    const store = window._e2e_store;
    if (!store) {
      throw new Error("E2E store not available");
    }
    const { savedGames } = store.getState();
    return {
      saveKeys: Object.keys(savedGames.saves),
      lastSavedCampaignName: savedGames.lastSavedCampaignLocator?.campaignName,
    };
  });

/**
 * Pull the small "swops test" campaign out of supabase and re-package it as
 * the editor's PlayTest URL, with its rooms in `roomsData`.
 *
 * Reuses {@link makeDataCampaignLocator} from src so the test exercises the actual
 * encoding the app understands. The full original campaign is too large to
 * fit in a query string the local preview server will accept, so a small
 * test campaign is used instead.
 */
const buildPlaytestUrl = async (): Promise<string> => {
  const campaign = await loadCampaignFixtureFromDb(postgrestDbClient, {
    campaignName: "swops_test",
    userId: jimAtBlockstackingUserId,
  });
  const searchParams = typedURLSearchParams("cheats=1&track=0");
  setCampaignSearchParams(
    searchParams,
    await makeDataCampaignLocator(campaign.rooms, campaign.locator),
  );
  return `/?${searchParams}`;
};

test.describe("playtest mode does not persist saves", () => {
  test.setTimeout(120_000 * osSlowness);

  test.beforeEach(async ({ page }) => {
    await setupE2ePage(page);
  });

  test("playing through a playtest URL leaves the saves dict untouched", async ({
    page,
  }) => {
    let playtestUrl: string;

    await test.step("Build a playtest URL from the swops test campaign", async () => {
      playtestUrl = await buildPlaytestUrl();
      expect(playtestUrl).toContain("campaignType=data");
    });

    await test.step("Navigate to the playtest URL and wait for game state", async () => {
      await page.goto(playtestUrl);
      await waitForGameState(page);
    });

    await test.step("Playtest skips the crowns intro", async () => {
      expect(await page.locator('[data-dialog-id="crowns"]').count()).toBe(0);
    });

    await test.step("Press Enter to swop characters (would normally write a save)", async () => {
      // games of a "data" campaign, as a playtest is, are never saved
      const startCharacter = await getCurrentCharacter(page);
      const afterId = await snapshotE2eCursor(page);
      await dispatchKeyPress(page, "Enter", "Enter");
      // wait for the swop to actually land rather than guessing a delay:
      await waitForCharacterToChangeFrom(page, startCharacter, afterId);
      expect(await getCurrentCharacter(page)).not.toBe(startCharacter);
    });

    await test.step("Saves dict stays empty after playtest interactions", async () => {
      const savesAfterPlaytest = await getSavedGames(page);
      expect(savesAfterPlaytest.saveKeys).toEqual([]);
      expect(savesAfterPlaytest.lastSavedCampaignName).toBeUndefined();
    });
  });
});
