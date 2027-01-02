import { produce } from "immer";
import { beforeEach, describe, expect, test } from "vitest";

import {
  basicCampaign,
  firstRoomId,
  type ItemsInTestRoomJson,
  secondRoomId,
  setUpBasicGame,
  setupGameForCampaign,
} from "../../../_testUtils/basicRoom";
import {
  headOverHeelsState,
  headState,
  heelsState,
  item,
  itemState,
} from "../../../_testUtils/characterState";
import { goIntoSymbiosis } from "../../../_testUtils/goIntoSymbiosis";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import { playGameThrough } from "../../../_testUtils/playGameThrough";
import {
  anyHolds,
  currentRoomIs,
  hasCollided,
  itemIsInRoom,
  not,
} from "../../../_testUtils/playThroughUntilHelpers";
import { reloadFromSave } from "../../../_testUtils/reloadFromSave";
import { selectPickupsCollected } from "../../../store/slices/gameMenus/gameMenusSelectors";
import { store } from "../../../store/store";
import type { Xyz } from "../../../utils/vectors/vectors";
import { selectCurrentRoomState } from "../../gameState/gameStateSelectors/selectCurrentRoomState";

beforeEach(() => {
  resetStore();
});

test("character walks into pickup", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      head: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: {
          which: "head",
        },
      },
      pickupTwoSquaresFromHead: {
        type: "pickup",
        position: { x: 2, y: 0, z: 0 },
        config: {
          gives: "extra-life",
        },
      },
      pickupCharactersWillNotGetInThisTest: {
        type: "pickup",
        position: { x: 4, y: 4, z: 0 },
        config: {
          gives: "extra-life",
        },
      },
    },
  });

  expect(headState(gameState).lives).toBe(8);

  // walk left for one second at 60fps:
  playGameThrough(gameState, {
    setupInitialInput(inputState) {
      inputState.mockDirectionPressed = "left";
    },
  });

  // should have recorded collecting the pickup:
  expect(
    selectPickupsCollected(store.getState())[firstRoomId]?.[
      "pickupTwoSquaresFromHead"
    ],
  ).toBe(true);
  // the pickup should have disappeared:
  expect(
    selectCurrentRoomState(gameState)?.items["pickupTwoSquaresFromHead"],
  ).toBeUndefined();
  expect(headState(gameState).lives).toBe(10);

  // but not this one (included as a control):
  expect(
    selectPickupsCollected(store.getState())[firstRoomId]?.[
      "pickupCharactersWillNotGetInThisTest"
    ],
  ).toBeFalsy();
  expect(
    selectCurrentRoomState(gameState)?.items[
      "pickupCharactersWillNotGetInThisTest"
    ],
  ).not.toBeUndefined();
});

test("when character walks into pickup that they are not eligible to collect, they just push it", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      head: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: {
          which: "head",
        },
      },
      bag: {
        type: "pickup",
        position: { x: 2, y: 0, z: 0 },
        config: {
          gives: "bag",
        },
      },
    },
  });

  // the pickup should have moved:
  const bagStartingX =
    selectCurrentRoomState(gameState)!.items["bag"].state.box.x;

  playGameThrough(gameState, {
    setupInitialInput(inputState) {
      inputState.mockDirectionPressed = "left";
    },
  });

  // should *not* have recorded collecting the pickup:
  expect(
    selectPickupsCollected(store.getState())[firstRoomId]?.["bag"],
  ).toBeUndefined();
  // the pickup should *not* have disappeared:
  expect(selectCurrentRoomState(gameState)?.items["bag"]).toBeDefined();

  // the pickup should have moved (been pushed):
  expect(
    selectCurrentRoomState(gameState)?.items["bag"].state.box.x,
  ).toBeGreaterThan(bagStartingX);
});

describe.for([
  { toucher: "turtle", gives: "bag", collects: false },
  { toucher: "turtle", gives: "hooter", collects: false },
  { toucher: "turtle", gives: "extra-life", collects: false },
  { toucher: "head", gives: "bag", collects: false },
  { toucher: "head", gives: "hooter", collects: true },
  { toucher: "head", gives: "extra-life", collects: true },
  { toucher: "heels", gives: "bag", collects: true },
  { toucher: "heels", gives: "hooter", collects: false },
  { toucher: "heels", gives: "extra-life", collects: true },
  { toucher: "headOverHeels", gives: "bag", collects: true },
  { toucher: "headOverHeels", gives: "hooter", collects: true },
  { toucher: "headOverHeels", gives: "extra-life", collects: true },
] as const)(
  "$toucher and a $gives pickup: collects is $collects",
  ({ toucher, gives, collects }) => {
    const toucherAt = (position: Xyz): ItemsInTestRoomJson => {
      switch (toucher) {
        case "turtle":
          return {
            // walks forwards (to the left), unless a block is in its way:
            turtle: {
              type: "turtle",
              position,
              config: {
                locomotion: "forwards",
                direction: "left",
                disabled: false,
              },
            },
          };
        case "head":
        case "heels":
          return {
            [toucher]: { type: "player", position, config: { which: toucher } },
          };
        case "headOverHeels":
          // head on heels, ready to join:
          return {
            heels: { type: "player", position, config: { which: "heels" } },
            head: {
              type: "player",
              position: { ...position, z: position.z + 1 },
              config: { which: "head" },
            },
          };
      }
    };

    // the game needs a player, so rooms without heels get them, well out of the way:
    const withHeels = (firstRoomItems: ItemsInTestRoomJson) =>
      produce(firstRoomItems, (draftItems) => {
        draftItems.heels ??= {
          type: "player",
          position: { x: 7, y: 7, z: 0 },
          config: { which: "heels" },
        };
      });

    test("toucher walks into pickup", () => {
      const gameState = setUpBasicGame({
        firstRoomItems: withHeels({
          ...toucherAt({ x: 0, y: 1, z: 0 }),
          pickup: {
            type: "pickup",
            position: { x: 2, y: 1, z: 0 },
            config: { gives },
          },
        }),
      });
      if (toucher === "headOverHeels") {
        goIntoSymbiosis(gameState);
      }

      playGameThrough(gameState, {
        setupInitialInput(mockInputStateTracker) {
          if (toucher !== "turtle") {
            mockInputStateTracker.mockDirectionPressed = "left";
          }
        },
        until: anyHolds(
          not(itemIsInRoom("pickup")),
          hasCollided(toucher, "pickup"),
        ),
        failAfter: 5_000,
      });
      // a collision can be recorded before what it causes happens:
      playGameThrough(gameState, { forTime: 100 });

      expect({
        collected:
          selectPickupsCollected(store.getState())[firstRoomId]?.["pickup"] ===
          true,
        inRoom: item<"pickup">(gameState, "pickup") !== undefined,
      }).toEqual({ collected: collects, inRoom: !collects });
    });

    test("pickup is pushed into toucher", () => {
      const gameState = setUpBasicGame({
        firstRoomItems: withHeels({
          // walks forwards, pushing the pickup ahead of it:
          pusher: {
            type: "turtle",
            position: { x: 0, y: 1, z: 0 },
            config: {
              locomotion: "forwards",
              direction: "left",
              disabled: false,
            },
          },
          pickup: {
            type: "pickup",
            position: { x: 1, y: 1, z: 0 },
            config: { gives },
          },
          ...toucherAt({ x: 2, y: 1, z: 0 }),
          // keeps a turtle toucher still:
          blocker: {
            type: "block",
            position: { x: 3, y: 1, z: 0 },
            config: { style: "organic" },
          },
        }),
      });
      if (toucher === "headOverHeels") {
        goIntoSymbiosis(gameState);
      }

      playGameThrough(gameState, {
        until: anyHolds(
          not(itemIsInRoom("pickup")),
          hasCollided(toucher, "pickup"),
        ),
        failAfter: 5_000,
      });
      // a collision can be recorded before what it causes happens:
      playGameThrough(gameState, { forTime: 100 });

      expect({
        collected:
          selectPickupsCollected(store.getState())[firstRoomId]?.["pickup"] ===
          true,
        inRoom: item<"pickup">(gameState, "pickup") !== undefined,
      }).toEqual({ collected: collects, inRoom: !collects });
    });

    test("pickup falls on toucher", () => {
      const gameState = setUpBasicGame({
        firstRoomItems: withHeels({
          ...toucherAt({ x: 1, y: 1, z: 0 }),
          // keeps a turtle toucher still:
          blocker: {
            type: "block",
            position: { x: 2, y: 1, z: 0 },
            config: { style: "organic" },
          },
          pickup: {
            type: "pickup",
            position: { x: 1, y: 1, z: 4 },
            config: { gives },
          },
        }),
      });
      if (toucher === "headOverHeels") {
        goIntoSymbiosis(gameState);
      }

      playGameThrough(gameState, {
        until: anyHolds(
          not(itemIsInRoom("pickup")),
          hasCollided(toucher, "pickup"),
        ),
        failAfter: 5_000,
      });
      // a collision can be recorded before what it causes happens:
      playGameThrough(gameState, { forTime: 100 });

      expect({
        collected:
          selectPickupsCollected(store.getState())[firstRoomId]?.["pickup"] ===
          true,
        inRoom: item<"pickup">(gameState, "pickup") !== undefined,
      }).toEqual({ collected: collects, inRoom: !collects });
    });

    test("toucher falls on pickup", () => {
      // head and heels can't join in mid-air, so they join on a ledge, then walk off it:
      const walksOffLedge = toucher === "headOverHeels";

      const gameState = setUpBasicGame({
        firstRoomItems: withHeels(
          walksOffLedge ?
            {
              ledgeBottom: {
                type: "block",
                position: { x: 0, y: 1, z: 0 },
                config: { style: "organic" },
              },
              ledgeTop: {
                type: "block",
                position: { x: 0, y: 1, z: 1 },
                config: { style: "organic" },
              },
              ...toucherAt({ x: 0, y: 1, z: 2 }),
              pickup: {
                type: "pickup",
                position: { x: 1, y: 1, z: 0 },
                config: { gives },
              },
            }
          : {
              ...toucherAt({ x: 1, y: 1, z: 2 }),
              // keeps a turtle toucher falling straight down:
              blocker: {
                type: "block",
                position: { x: 2, y: 1, z: 2 },
                config: { style: "organic" },
              },
              pickup: {
                type: "pickup",
                position: { x: 1, y: 1, z: 0 },
                config: { gives },
              },
            },
        ),
      });
      if (toucher === "headOverHeels") {
        goIntoSymbiosis(gameState);
      }

      playGameThrough(gameState, {
        setupInitialInput(mockInputStateTracker) {
          if (walksOffLedge) {
            mockInputStateTracker.mockDirectionPressed = "left";
          }
        },
        frameCallbacks(gameState, mockInputStateTracker) {
          // stops walking once off the ledge, to fall straight down:
          if (
            walksOffLedge &&
            headOverHeelsState(gameState).action === "falling"
          ) {
            mockInputStateTracker.mockDirectionPressed = undefined;
          }
        },
        until: anyHolds(
          not(itemIsInRoom("pickup")),
          hasCollided(toucher, "pickup"),
        ),
        failAfter: 5_000,
      });
      // a collision can be recorded before what it causes happens:
      playGameThrough(gameState, { forTime: 100 });

      expect({
        collected:
          selectPickupsCollected(store.getState())[firstRoomId]?.["pickup"] ===
          true,
        inRoom: item<"pickup">(gameState, "pickup") !== undefined,
      }).toEqual({ collected: collects, inRoom: !collects });
    });
  },
);

test("character stand on pickup by walking off adjacent block", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      head: {
        type: "player",
        position: { x: 0, y: 0, z: 1 },
        config: {
          which: "head",
        },
      },
      block0: {
        type: "block",
        position: { x: 0, y: 0, z: 0 },
        config: {
          style: "organic",
        },
      },
      block1: {
        type: "block",
        position: { x: 1, y: 0, z: 0 },
        config: {
          style: "organic",
        },
      },
      block2: {
        type: "block",
        position: { x: 2, y: 0, z: 0 },
        config: {
          style: "organic",
        },
      },
      pickupOnTheFloor: {
        type: "pickup",
        position: { x: 3, y: 0, z: 0 },
        config: {
          gives: "extra-life",
        },
      },
    },
  });

  expect(headState(gameState).lives).toBe(8);

  // walk left for one second at 60fps:
  playGameThrough(gameState, {
    until: 3_000,
    setupInitialInput(inputState) {
      inputState.mockDirectionPressed = "left";
    },
  });

  // should have recorded collecting the pickup:
  expect(
    selectPickupsCollected(store.getState())[firstRoomId]?.["pickupOnTheFloor"],
  ).toBe(true);
  // the pickup should have disappeared:
  expect(
    selectCurrentRoomState(gameState)?.items["pickupOnTheFloor"],
  ).toBeUndefined();
  expect(headState(gameState).lives).toBe(10);
});

test("pickup can land on character", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 4, z: 0 },
        config: {
          which: "heels",
        },
      },
      pickupAboveHeels: {
        type: "pickup",
        position: { x: 0, y: 4, z: 2 },
        config: {
          gives: "extra-life",
        },
      },
    },
  });

  // walk left for one second at 60fps:
  playGameThrough(gameState);

  // should have collected the pickup:
  expect(
    selectPickupsCollected(store.getState())[firstRoomId]?.["pickupAboveHeels"],
  ).toBe(true);
  expect(heelsState(gameState).lives).toBe(10);
  // the pickup should have disappeared:
  expect(
    selectCurrentRoomState(gameState)?.items["pickupAboveHeels"],
  ).toBeUndefined();
});

test("after collecting a fast pickup, head has fast steps", () => {
  // confirms fix for a bug where head couldn't collect the fast steps:
  // https://discord.com/channels/1346483548290285568/1346483548290285571/1386696014236352612

  const gameState = setUpBasicGame({
    firstRoomItems: {
      head: {
        type: "player",
        position: { x: 0, y: 4, z: 0 },
        config: {
          which: "head",
        },
      },
      pickupLeftOfHead: {
        type: "pickup",
        position: { x: 2, y: 4, z: 0 },
        config: {
          gives: "fast",
        },
      },
    },
  });

  //confirm it sets up with this number negative:
  expect(headState(gameState).fastStepsStartedAtDistance).toBeLessThan(0);

  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = "left";
    },
    until(gameState) {
      //picked up means no longer negative:
      return headState(gameState).fastStepsStartedAtDistance > 0;
    },
    // set frame rate low since it doesn't matter for this test:
    frameRate: { fps: [15] }, // keep frame rate low to reduce computation
  });
});

test.todo(
  "pickups do not reload back after collecting, leaving room, and coming back",
  () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 5, y: 2.5, z: 0 },
          config: {
            which: "heels",
          },
        },
        pickupOnFloor: {
          type: "pickup",
          position: { x: 2.5, y: 2, z: 0 },
          config: {
            gives: "extra-life",
          },
        },
        doorToSecondRoom: {
          type: "door",
          position: { x: 0, y: 2, z: 0 },
          config: { direction: "right", toRoom: secondRoomId },
        },
      },
      secondRoomItems: {
        doorToFirstRoom: {
          type: "door",
          position: { x: 8, y: 2, z: 0 },
          config: { direction: "left", toRoom: firstRoomId },
        },
      },
    });

    let visitedSecond = false;

    // walk left for one second at 60fps:
    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "right";
      },
      frameCallbacks(gameState, mockInputStateTracker) {
        if (gameState.characterRooms.heels?.id === "secondRoom") {
          visitedSecond = true;
          // walk back to the first room:
          mockInputStateTracker.mockDirectionPressed = "left";
        }
      },
      until(gameState) {
        return (
          visitedSecond && gameState.characterRooms.heels?.id === "firstRoom"
        );
      },
    });

    expect(
      selectPickupsCollected(store.getState())[firstRoomId]?.["pickupOnFloor"],
    ).toBe(true);
    expect(gameState.characterRooms.heels?.id).toBe("firstRoom");
    expect(gameState.characterRooms.heels?.items.pickupOnFloor).toBeUndefined();
  },
);

test.for([1, 2] as const)(
  "pickups can move onto the player and are collected (falling from block height %i)",
  (fallFromHeight) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        head: {
          type: "player",
          config: {
            which: "head",
          },
          position: {
            x: 4,
            y: 0,
            z: 0,
          },
        },
        conveyor: {
          type: "conveyor",
          config: {
            direction: "left",
            times: {
              x: 4,
            },
          },
          position: {
            x: 0,
            y: 0,
            z: fallFromHeight - 1,
          },
        },
        pickup: {
          type: "pickup",
          config: {
            gives: "doughnuts",
          },
          position: {
            x: 2,
            y: 0,
            z: fallFromHeight,
          },
        },
        pusher: {
          type: "portableBlock",
          config: {
            style: "drum",
          },
          position: {
            x: 1,
            y: 0,
            z: fallFromHeight,
          },
        },
        pusher2: {
          type: "portableBlock",
          config: {
            style: "drum",
          },
          position: {
            x: 0,
            y: 0,
            z: fallFromHeight,
          },
        },
      },
    });

    playGameThrough(gameState, {
      until(gameState) {
        return headState(gameState).doughnuts === 6;
      },
      frameCallbacks(gameState) {
        const pickup = itemState<"pickup">(gameState, "pickup");
        if (pickup && pickup.standingOnItemId === "floor") {
          expect.fail(
            "pickup slid on head, over them, and landed on the floor without being collected",
          );
        }
      },
      frameRate: { fps: [15] },
    });

    // protect against double pickup:
    playGameThrough(gameState, {
      until: 1_000,
      frameCallbacks(gameState) {
        const doughnutCount = headState(gameState).doughnuts as number;
        if (doughnutCount > 6) {
          expect.fail("pickup was collected more than once");
        }
      },
      frameRate: { fps: [15] },
    });

    expect(
      itemState(gameState, "pickup"),
      "pickup should be removed from the room",
    ).toBeUndefined();
  },
);

test("a collected pickup is still gone from its room after leaving, reloading and coming back", () => {
  const campaign = basicCampaign({
    firstRoomItems: {
      head: {
        type: "player",
        // at this y head is aligned to get through the door without colliding with the doorframe
        position: { x: 4, y: 2.5, z: 0 },
        config: { which: "head" },
      },
      extraLifeOnTheWayToTheDoor: {
        type: "pickup",
        position: { x: 2, y: 2.5, z: 0 },
        config: { gives: "extra-life" },
      },
      doorToSecondRoom: {
        type: "door",
        position: { x: 0, y: 2, z: 0 },
        config: { direction: "right", toRoom: secondRoomId },
      },
    },
    secondRoomItems: {
      doorToFirstRoom: {
        type: "door",
        position: { x: 8, y: 2, z: 0 },
        config: { direction: "left", toRoom: firstRoomId },
      },
    },
  });
  const gameState = setupGameForCampaign(campaign);

  // walk through the pickup and on through the door:
  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = "right";
    },
    until: currentRoomIs(secondRoomId),
    failAfter: 5_000,
  });
  expect(headState(gameState).lives).toBe(10);

  const reloadedGameState = reloadFromSave(gameState, campaign);

  // walk back into the room the pickup was in:
  playGameThrough(reloadedGameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = "left";
    },
    until: currentRoomIs(firstRoomId),
    failAfter: 5_000,
  });

  // the pickup has not respawned:
  expect(
    itemState<"pickup">(reloadedGameState, "extraLifeOnTheWayToTheDoor"),
  ).toBeUndefined();
});
