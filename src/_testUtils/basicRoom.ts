import { loadGameState } from "../game/gameState/loadGameState";
import type { JsonItem } from "../model/json/JsonItem";
import { type Campaign, campaignFormatVersion } from "../model/modelTypes";
import type { RoomJson } from "../model/RoomJson";
import { addPerimeterWallsToRoom } from "./addPerimeterWallsToRoom";
import { gameStartedWithCampaign } from "./initStoreForTests";
import {
  type GameStateWithMockInput,
  MockInputStateTracker,
} from "./MockInputStateTracker";

/**
 * Utilities for setting up a basic example room - for testing
 */

export const firstRoomId = "firstRoom" as const;
// we have a second room to test doors, teleporters etc
export const secondRoomId = "secondRoom" as const;
export type TestRoomId = typeof firstRoomId | typeof secondRoomId;

type TestRoomJson = RoomJson<TestRoomId, string, "blacktooth">;
export type ItemsInTestRoomJson = TestRoomJson["items"];

export const basicRoomSize = { x: 8, y: 8 };
export const basicEmptyRoom = <RoomId extends string = string>(): RoomJson<
  RoomId,
  string,
  "blacktooth"
> => ({
  planet: "blacktooth",
  color: { hue: "cyan", shade: "basic" },
  items: {
    floor: {
      type: "floor",
      config: {
        floorType: "standable",
        scenery: "blacktooth",
        times: basicRoomSize,
      },
      position: { x: 0, y: 0, z: 0 },
    },
  },
});
const basicEmptyRoomWithItems = (items: ItemsInTestRoomJson): TestRoomJson => {
  const emptyRoom = basicEmptyRoom<TestRoomId>();

  return {
    ...emptyRoom,
    items: {
      ...emptyRoom.items,
      ...items,
    },
  };
};

export const setupGameForCampaign = <RoomId extends string>(
  campaign: Campaign<RoomId>,
) => {
  gameStartedWithCampaign(campaign);

  const gameState = loadGameState<RoomId>({
    campaign,
    inputStateTracker: new MockInputStateTracker(),
  }) as GameStateWithMockInput;

  return gameState;
};

export type BasicGameStateOptions = {
  firstRoomItems: ItemsInTestRoomJson;
  firstRoomProps?: Partial<TestRoomJson>;
  secondRoomItems?: ItemsInTestRoomJson;
  secondRoomProps?: Partial<TestRoomJson>;
  firstRoomDeadlyFloor?: boolean;
  secondRoomDeadlyFloor?: boolean;
};

/**
 * the campaign of the two basic test rooms
 */
export const basicCampaign = ({
  firstRoomItems,
  firstRoomProps = {},
  secondRoomItems = {},
  secondRoomProps = {},
  firstRoomDeadlyFloor = false,
  secondRoomDeadlyFloor = false,
}: BasicGameStateOptions): Campaign<TestRoomId> => {
  const campaign: Campaign<TestRoomId> = {
    formatVersion: campaignFormatVersion,
    locator: {
      // as if loaded from the db, although this fake campaign is only local:
      type: "db",
      campaignName: "basicGameStateTestCampaign",
      userId: "anon",
      version: 0,
    },
    rooms: {
      [firstRoomId]: addPerimeterWallsToRoom({
        ...basicEmptyRoomWithItems(firstRoomItems),
        ...firstRoomProps,
      }),
      [secondRoomId]: addPerimeterWallsToRoom({
        ...basicEmptyRoomWithItems(secondRoomItems),
        ...secondRoomProps,
      }),
    },
  };

  if (firstRoomDeadlyFloor) {
    const floorItem = campaign.rooms[firstRoomId].items.floor as JsonItem<
      "floor",
      TestRoomId
    >;
    floorItem.config = {
      floorType: "deadly",
      times: floorItem.config.times,
    };
  }
  if (secondRoomDeadlyFloor) {
    const floorItem = campaign.rooms[secondRoomId].items.floor as JsonItem<
      "floor",
      TestRoomId
    >;
    floorItem.config = {
      floorType: "deadly",
      times: floorItem.config.times,
    };
  }

  return campaign;
};

export const setUpBasicGame = (
  options: BasicGameStateOptions,
): GameStateWithMockInput => setupGameForCampaign(basicCampaign(options));
