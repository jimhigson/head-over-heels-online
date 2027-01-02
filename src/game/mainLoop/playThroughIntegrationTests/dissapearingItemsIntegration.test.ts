import { beforeEach, describe, expect, test } from "vitest";

import {
  type ItemsInTestRoomJson,
  setUpBasicGame,
} from "../../../_testUtils/basicRoom";
import {
  headState,
  heelsState,
  item,
  itemState,
} from "../../../_testUtils/characterState";
import { goIntoSymbiosis } from "../../../_testUtils/goIntoSymbiosis";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import { playGameThrough } from "../../../_testUtils/playGameThrough";
import { itemIsInRoom, not } from "../../../_testUtils/playThroughUntilHelpers";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import { size } from "../../../utils/iterators/size";

beforeEach(() => {
  resetStore();
});

describe("dissapearing items", () => {
  const gameStateWithDisappearingBlocks = () =>
    setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: 0, z: 1 },
          config: {
            which: "heels",
          },
        },
        disappearingBlock0: {
          type: "block",
          position: { x: 0, y: 0, z: 0 },
          config: {
            style: "organic",
            disappearing: true,
          },
        },
        disappearingBlock1: {
          type: "block",
          // note elevated block tests that can get up on and jump off disappearing blocks
          // - this is needed for heels' tricky jumping rooms such as #egyptus15
          position: { x: 0, y: 1, z: 1 },
          config: {
            style: "organic",
            disappearing: true,
          },
        },
        disappearingBlock2: {
          type: "block",
          position: { x: 0, y: 2, z: 0 },
          config: {
            style: "organic",
            disappearing: true,
          },
        },
        disappearingBlock3: {
          type: "block",
          position: { x: 0, y: 3, z: 0 },
          config: {
            style: "organic",
            disappearing: true,
          },
        },
        pickup: {
          type: "pickup",
          position: { x: 0, y: 4, z: 2 },
          config: {
            gives: "extra-life",
          },
        },
      },
      firstRoomDeadlyFloor: true,
    });

  test("can jump along a line of disappearing blocks", () => {
    playGameThrough(gameStateWithDisappearingBlocks(), {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "away";
        mockInputStateTracker.mockPressing("jump");
      },
      frameCallbacks(gameState) {
        // should not lose any lives
        expect(heelsState(gameState).lives).toBeGreaterThanOrEqual(8);
      },
      until(gameState) {
        // got two more lives
        return heelsState(gameState).lives === 10;
      },
    });
  });
  test("can partially destroy a multiplied dissapearing blocks in the json", () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 3, y: 0, z: 3 },
          config: {
            which: "heels",
          },
        },
        // 3- long block, but should only land on the middle one:
        disappearingBlock0: {
          type: "block",
          position: { x: 2, y: 0, z: 0 },
          config: {
            style: "organic",
            times: { x: 3 },
            disappearing: true,
          },
        },
      },
      firstRoomDeadlyFloor: true,
    });

    playGameThrough(gameState, {
      until: 2_000,
    });

    const blocksInRoomCount = size(
      roomItemsIterable(gameState.characterRooms.heels!.items).filter(
        (item) => item.type === "block",
      ),
    );

    expect(blocksInRoomCount).toBe(2);
  });
  test("can not walk along a line of disappearing blocks", () => {
    playGameThrough(gameStateWithDisappearingBlocks(), {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "away";
        // not jumping
      },
      until(gameState) {
        // lost a life
        return heelsState(gameState).lives === 7;
      },
    });
  });
  test("can jump along a line of pickups, collecting them", () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: 0, z: 2 },
          config: {
            which: "heels",
          },
        },
        disappearingpickup0: {
          type: "pickup",
          position: { x: 0, y: 0, z: 0 },
          config: {
            gives: "extra-life",
          },
        },
        disappearingpickup1: {
          type: "pickup",
          position: { x: 0, y: 1, z: 0 },
          config: {
            gives: "extra-life",
          },
        },
        disappearingpickup2: {
          type: "pickup",
          position: { x: 0, y: 2, z: 0 },
          config: {
            gives: "extra-life",
          },
        },
        disappearingpickup3: {
          type: "pickup",
          // note the block is higher, testing that the player can climb up disappearing blocks as heels.
          // this requires that they don't vanish as soon as they are touched, but only when stood on
          position: { x: 0, y: 3, z: 0 },
          config: {
            gives: "extra-life",
          },
        },
      },
      firstRoomDeadlyFloor: true,
    });

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "away";
        mockInputStateTracker.mockPressing("jump");
      },
      frameCallbacks(gameState) {
        // should not lose any lives. If this happens, was not able to jump off pickups as they are collected
        // and fell onto the deadly floor
        expect(heelsState(gameState).lives).toBeGreaterThanOrEqual(8);
      },
      until(gameState) {
        // got 4 x 2 more lives
        return heelsState(gameState).lives === 16;
      },
    });
  });

  describe("detecting on=stand - tricky cases", () => {
    test("jumping against a single dissapearing blocks", () => {
      const gameState = setUpBasicGame({
        firstRoomItems: {
          heels: {
            type: "player",
            position: { x: 0, y: 0, z: 0 },
            config: {
              which: "heels",
            },
          },
          block0: {
            type: "block",
            position: { x: 0, y: 1, z: 0 },
            config: {
              style: "organic",
              disappearing: true,
            },
          },
        },
      });

      playGameThrough(gameState, {
        setupInitialInput(mockInputStateTracker) {
          mockInputStateTracker.mockDirectionPressed = "away";
          mockInputStateTracker.mockPressing("jump");
        },
        until: 5_000,
      });

      // didn't remove either of these items - heels can jump against them
      // but never get on top of either:
      expect(item(gameState, "block0")).not.toBeDefined();
    });
    test.each([
      { block0Dissapearing: false, block1Dissapearing: true },
      { block0Dissapearing: true, block1Dissapearing: false },
      { block0Dissapearing: true, block1Dissapearing: true },
    ])(
      "jumping against a stack of 2 blocks %o",
      ({ block0Dissapearing, block1Dissapearing }) => {
        const gameState = setUpBasicGame({
          firstRoomItems: {
            heels: {
              type: "player",
              position: { x: 0, y: 0, z: 0 },
              config: {
                which: "heels",
              },
            },
            block0: {
              type: "block",
              position: { x: 0, y: 1, z: 0 },
              config: {
                style: "organic",
                disappearing: block0Dissapearing || undefined,
              },
            },
            block1: {
              type: "block",
              position: { x: 0, y: 1, z: 1 },
              config: {
                style: "organic",
                disappearing: block1Dissapearing || undefined,
              },
            },
          },
        });

        playGameThrough(gameState, {
          setupInitialInput(mockInputStateTracker) {
            mockInputStateTracker.mockDirectionPressed = "away";
            mockInputStateTracker.mockPressing("jump");
          },
          until: 5_000,
        });

        // didn't remove either of these items - heels can jump against them
        // but never get on top of either:
        expect(item(gameState, "block0")).toBeDefined();
        expect(item(gameState, "block1")).toBeDefined();
      },
    );

    test("head jumping against a stack of 4 vanishing blocks doesn't make any disappear", () => {
      const gameState = setUpBasicGame({
        firstRoomItems: {
          head: {
            type: "player",
            position: { x: 0, y: 0, z: 0 },
            config: {
              which: "head",
            },
          },
          block0: {
            type: "block",
            position: { x: 0, y: 1, z: 0 },
            config: {
              style: "organic",
              disappearing: true,
            },
          },
          block1: {
            type: "block",
            position: { x: 0, y: 1, z: 1 },
            config: {
              style: "organic",
              disappearing: true,
            },
          },
          block2: {
            type: "block",
            position: { x: 0, y: 1, z: 2 },
            config: {
              style: "organic",
              disappearing: true,
            },
          },
          block3: {
            type: "block",
            position: { x: 0, y: 1, z: 3 },
            config: {
              style: "organic",
              disappearing: true,
            },
          },
        },
      });

      playGameThrough(gameState, {
        setupInitialInput(mockInputStateTracker) {
          mockInputStateTracker.mockDirectionPressed = "away";
          mockInputStateTracker.mockPressing("jump");
        },
        until: 10_000,
      });

      // didn't remove either of these items - heels can jump against them
      // but never get on top of either:
      expect(item(gameState, "block0")).toBeDefined();
      expect(item(gameState, "block1")).toBeDefined();
      expect(item(gameState, "block2")).toBeDefined();
      expect(item(gameState, "block3")).toBeDefined();
    });
  });

  test("hoh (in symbiosis) walking into a stack of 2 vanishing blocks doesn't make any disappear", () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: 0, z: 0 },
          config: {
            which: "heels",
          },
        },
        head: {
          type: "player",
          position: { x: 0, y: 0, z: 1 },
          config: {
            which: "head",
          },
        },
        block0: {
          type: "block",
          position: { x: 0, y: 1, z: 0 },
          config: {
            style: "organic",
            disappearing: true,
          },
        },
        block1: {
          type: "block",
          position: { x: 0, y: 1, z: 1 },
          config: {
            style: "organic",
            disappearing: true,
          },
        },
      },
    });

    goIntoSymbiosis(gameState);

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "away";
      },
      until: 10_000,
    });

    // didn't remove either of these items - heels can jump against them
    // but never get on top of either:
    expect(item(gameState, "block0")).toBeDefined();
    expect(item(gameState, "block1")).toBeDefined();
  });

  test.for<{ toucher: string; toucherItems: ItemsInTestRoomJson }>([
    {
      toucher: "heels",
      toucherItems: {
        heels: {
          type: "player",
          position: { x: 0, y: 1, z: 0 },
          config: { which: "heels" },
        },
      },
    },
    {
      toucher: "a turtle",
      toucherItems: {
        // the game needs a player, so heels is in the room, out of the way:
        heels: {
          type: "player",
          position: { x: 7, y: 7, z: 0 },
          config: { which: "heels" },
        },
        turtle: {
          type: "turtle",
          position: { x: 0, y: 1, z: 0 },
          config: { locomotion: "forwards", direction: "left" },
        },
      },
    },
  ])(
    "a disappearing barrier vanishes when $toucher walks into it",
    ({ toucherItems }) => {
      const gameState = setUpBasicGame({
        firstRoomItems: {
          ...toucherItems,
          barrier: {
            type: "barrier",
            position: { x: 2, y: 1, z: 0 },
            config: { axis: "y", disappearing: true },
          },
        },
      });

      playGameThrough(gameState, {
        setupInitialInput(mockInputStateTracker) {
          // heels walks into the barrier, where she is the toucher:
          mockInputStateTracker.mockDirectionPressed = "left";
        },
        until: not(itemIsInRoom("barrier")),
        failAfter: 2_000,
      });
    },
  );

  test("head jumping into a barrier wall passes through its disappearing barrier", () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        head: {
          type: "player",
          position: { x: 1, y: 1, z: 0 },
          config: { which: "head" },
        },
        // the wall is three barriers high, too high for head to jump over:
        lowerBarrier: {
          type: "barrier",
          position: { x: 3, y: 1, z: 0 },
          config: { axis: "y" },
        },
        disappearingBarrier: {
          type: "barrier",
          position: { x: 3, y: 1, z: 1 },
          config: { axis: "y", disappearing: true },
        },
        upperBarrier: {
          type: "barrier",
          position: { x: 3, y: 1, z: 2 },
          config: { axis: "y" },
        },
      },
    });

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "left";
        mockInputStateTracker.mockPressing("jump");
      },
      until: (gameState) => headState(gameState).standingOnItemId === null,
    });

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockNotPressing("jump");
      },
      // head is beyond the wall's far face:
      until: (gameState) =>
        headState(gameState).box.x >=
        itemState<"barrier">(gameState, "lowerBarrier").box.x +
          itemState<"barrier">(gameState, "lowerBarrier").box.xd,
      failAfter: 3_000,
    });
  });

  test("a disappearing conveyor vanishes when heels lands on it", () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 1, y: 1, z: 2 },
          config: { which: "heels" },
        },
        conveyor: {
          type: "conveyor",
          position: { x: 1, y: 1, z: 0 },
          config: { direction: "left", disappearing: true },
        },
      },
    });

    playGameThrough(gameState, {
      until: not(itemIsInRoom("conveyor")),
      failAfter: 1_000,
    });
  });
});
