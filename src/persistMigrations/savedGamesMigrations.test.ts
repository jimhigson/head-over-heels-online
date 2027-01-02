import { expect, test } from "vitest";

import { jimAtBlockstackingUserId, sequelCampaignLocator } from "../gameInfo";
import {
  gameStateLocatorKey,
  type SavedGamesSliceState,
} from "../store/slices/savedGames/savedGamesSlice";
import { savedGamesMigrations } from "./savedGamesMigrations";

test("v28 migrates every save in a reincarnation chain, its pickups and its rooms", async () => {
  // a v27 save, with one reincarnation point - each holds its pickups in its
  // gameState and a room predating progression counts:
  const v27State = {
    _persist: { version: 27, rehydrated: false },
    saves: {
      original: {
        gameState: {
          pickupsCollected: { room1: { bag: true, fish: true } },
          characterRooms: {
            head: { id: "room2", roomJson: { items: {} }, items: {} },
          },
          entryState: { head: { facing: { x: 1, y: 0, z: 0 } } },
        },
        gameInPlay: {
          reincarnationPoint: {
            gameState: {
              pickupsCollected: { room1: { fish: true } },
              characterRooms: {
                head: { id: "room1", roomJson: { items: {} }, items: {} },
              },
              entryState: {},
            },
            gameInPlay: {},
          },
        },
      },
    },
  };

  expect(await savedGamesMigrations(v27State, 28)).toEqual({
    _persist: { version: 27, rehydrated: false },
    saves: {
      original: {
        gameState: {
          characterRooms: {
            head: {
              id: "room2",
              roomJson: { items: {} },
              items: {},
              progression: 0,
            },
          },
          entryState: { head: { direction: { x: 1, y: 0, z: 0 } } },
        },
        gameInPlay: {
          pickupsCollected: { room1: { bag: true, fish: true } },
          reincarnationPoint: {
            gameState: {
              characterRooms: {
                head: {
                  id: "room1",
                  roomJson: { items: {} },
                  items: {},
                  progression: 0,
                },
              },
              entryState: {},
            },
            gameInPlay: { pickupsCollected: { room1: { fish: true } } },
          },
        },
      },
    },
  });
});

test("v28 gives a type to every campaign locator", async () => {
  const originalLocator = {
    userId: "@@original",
    campaignName: "original",
    version: -1,
  };
  const migratedOriginalLocator = {
    type: "bundled",
    userId: "@@original",
    campaignName: "original",
  };
  const dbLocator = { userId: "user", campaignName: "my campaign", version: 2 };
  const gameState = { characterRooms: {} };
  const v27State = {
    _persist: { version: 27, rehydrated: false },
    lastSavedCampaignLocator: { ...dbLocator },
    saves: {
      original: {
        gameState: { ...gameState },
        gameInPlay: {
          campaignLocator: { ...originalLocator },
          reincarnationPoint: {
            gameState: { ...gameState },
            gameInPlay: { campaignLocator: { ...originalLocator } },
          },
        },
      },
      community: {
        gameState: { ...gameState },
        gameInPlay: { campaignLocator: { ...dbLocator } },
      },
    },
  };

  const v28State = await savedGamesMigrations(v27State, 28);

  expect(v28State).toMatchObject({
    lastSavedCampaignLocator: { type: "db", ...dbLocator },
    saves: {
      original: {
        gameInPlay: {
          campaignLocator: migratedOriginalLocator,
          reincarnationPoint: {
            gameInPlay: { campaignLocator: migratedOriginalLocator },
          },
        },
      },
      community: {
        gameInPlay: { campaignLocator: { type: "db", ...dbLocator } },
      },
    },
  });
  // bundled campaigns have no versions:
  expect(v28State).not.toHaveProperty(
    "saves.original.gameInPlay.campaignLocator.version",
  );
});

/**
 * a v27 game of one of Jim's campaigns, and the key it was saved by
 */
const v27SaveOf = (campaignName: string, saveTime: number) => {
  const userId = jimAtBlockstackingUserId;
  return {
    key: gameStateLocatorKey({ type: "db", userId, campaignName, version: -1 }),
    save: {
      saveTime,
      gameState: { characterRooms: {} },
      gameInPlay: {
        campaignLocator: { userId, campaignName, version: -1 },
      },
    },
  };
};

test("v28 moves a game of v27's sequel, and of its reincarnation points, to the sequel's one name", async () => {
  const { key, save } = v27SaveOf("sequel_26", 1);
  const { save: reincarnationPoint } = v27SaveOf("sequel_26", 0);

  const v28State = await savedGamesMigrations(
    {
      _persist: { version: 27, rehydrated: false },
      lastSavedCampaignLocator: { ...save.gameInPlay.campaignLocator },
      saves: {
        [key]: {
          ...save,
          gameInPlay: { ...save.gameInPlay, reincarnationPoint },
        },
      },
    } as Parameters<typeof savedGamesMigrations>[0],
    28,
  );

  expect(v28State).toEqual({
    _persist: { version: 27, rehydrated: false },
    lastSavedCampaignLocator: sequelCampaignLocator,
    saves: {
      [gameStateLocatorKey(sequelCampaignLocator)]: expect.objectContaining({
        gameInPlay: expect.objectContaining({
          campaignLocator: sequelCampaignLocator,
          reincarnationPoint: expect.objectContaining({
            gameInPlay: expect.objectContaining({
              campaignLocator: sequelCampaignLocator,
            }),
          }),
        }),
      }),
    },
  });
});

test.for([
  { name: "sequel", saveTime: 1, keptSaveTime: 3 },
  { name: "sequel", saveTime: 9, keptSaveTime: 9 },
  { name: "sequel_25", saveTime: 1, keptSaveTime: 3 },
  { name: "sequel_25", saveTime: 9, keptSaveTime: 9 },
])(
  "v28 keeps only the game saved at $keptSaveTime as the sequel's, from sequel_26's saved at 3 and $name's at $saveTime",
  async ({ name, saveTime, keptSaveTime }) => {
    const sequel26 = v27SaveOf("sequel_26", 3);
    const other = v27SaveOf(name, saveTime);

    const v28State = (await savedGamesMigrations(
      {
        _persist: { version: 27, rehydrated: false },
        saves: { [sequel26.key]: sequel26.save, [other.key]: other.save },
      } as Parameters<typeof savedGamesMigrations>[0],
      28,
    )) as unknown as SavedGamesSliceState;

    expect(v28State.saves).toEqual({
      [gameStateLocatorKey(sequelCampaignLocator)]: expect.objectContaining({
        saveTime: keptSaveTime,
      }),
    });
  },
);
