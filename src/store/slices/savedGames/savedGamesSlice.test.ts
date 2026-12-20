import { expect, test } from "vitest";

import type { SavedGame } from "../../../game/gameState/saving/SavedGameState";
import type { DbCampaignLocator } from "../../../model/modelTypes";
import {
  gameStateLocatorKey,
  savedGamesSlice,
  selectSaveForCampaign,
} from "./savedGamesSlice";

const locator: DbCampaignLocator = {
  type: "db",
  userId: "user",
  campaignName: "my campaign",
  version: 3,
};

test("the key of a campaign's saves is only its user and name", () => {
  expect(gameStateLocatorKey(locator)).toBe(
    '{"campaignName":"my campaign","userId":"user"}',
  );
});

test("a playtest does not find the save of the campaign it was made from", () => {
  const save = {} as SavedGame;
  const state = {
    savedGames: {
      ...savedGamesSlice.getInitialState(),
      saves: { [gameStateLocatorKey(locator)]: save },
    },
  };

  expect([
    selectSaveForCampaign(state, locator),
    selectSaveForCampaign(state, {
      ...locator,
      type: "data",
      formatVersion: 2,
      roomsData: "H4sI",
    }),
  ]).toEqual([save, undefined]);
});
