import { expect, type Page } from "@playwright/test";

import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import { openEditor } from "./testUtils/editorInteractions";
import {
  waitForGameReady,
  waitForRoomToRender,
} from "./testUtils/gameStateQueries";
import {
  createLocalSupabaseDbUser,
  saveCampaignToLocalSupabaseDb,
  uniqueName,
} from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

/**
 * press the toolbar's playtest button, giving the tab the game opens in
 */
const pressPlaytest = async (editorPage: Page): Promise<Page> => {
  const gameTabOpening = editorPage.context().waitForEvent("page");
  await editorPage
    .getByRole("group", { name: "toolbar" })
    .getByRole("button", { name: "Playtest", exact: true })
    .click();
  const gamePage = await gameTabOpening;
  await waitForGameReady(gamePage);
  return gamePage;
};

/**
 * the campaign the game is playing
 */
const campaignBeingPlayed = (gamePage: Page) =>
  gamePage.evaluate(() => window._e2e_gamePageGameAi!.gameState.campaign);

test("playtesting a campaign opened from the db plays that campaign in the game, in the room being edited", async ({
  page,
}) => {
  const alice = await createLocalSupabaseDbUser("alice");
  const alicesCampaign = uniqueName("alices-campaign");
  await saveCampaignToLocalSupabaseDb({
    locator: {
      type: "db",
      userId: alice.id,
      campaignName: alicesCampaign,
      version: 2,
    },
    rooms: { skiHeadsMeetingRoom },
    meta: { published: true },
  });
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await toolbar.getByRole("button", { name: "Open…", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Open campaign" })
    .getByRole("button", { name: alicesCampaign, exact: true })
    .click();
  await expect(toolbar).toContainText(`Campaign: ‘${alicesCampaign}’ v2`);

  const gamePage = await pressPlaytest(page);

  await waitForRoomToRender(gamePage, "skiHeadsMeetingRoom");
  expect(await campaignBeingPlayed(gamePage)).toEqual({
    locator: {
      type: "data",
      userId: alice.id,
      campaignName: alicesCampaign,
      version: -1,
      roomsData: expect.any(String),
    },
    rooms: { skiHeadsMeetingRoom },
  });
});

test("a campaign that has never been named or saved can be playtested", async ({
  page,
}) => {
  await openEditor(page);

  const gamePage = await pressPlaytest(page);

  await waitForRoomToRender(gamePage, "room_0");
});
