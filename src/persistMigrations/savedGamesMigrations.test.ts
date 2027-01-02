import { expect, test } from "vitest";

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
