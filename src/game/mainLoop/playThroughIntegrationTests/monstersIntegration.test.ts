import { beforeEach, expect, test } from "vitest";

import { setUpBasicGame } from "../../../_testUtils/basicRoom";
import { headState, itemState } from "../../../_testUtils/characterState";
import { describedForAllFrameRates } from "../../../_testUtils/describedForAllFrameRates";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import {
  playGameThrough,
  type UntilFunction,
} from "../../../_testUtils/playGameThrough";
import { hasCollided } from "../../../_testUtils/playThroughUntilHelpers";
import type { IndividualCharacterName } from "../../../model/modelTypes";
import { xyzEqual } from "../../../utils/vectors/vectors";
import { selectCurrentPlayableItem } from "../../gameState/gameStateSelectors/selectPlayableItem";

beforeEach(() => {
  resetStore();
});

// doesn't test that it rushes towards headOverHeels - loading the campaign doesn't support
// starting in symbiosis
test.each(["head", "heels"] as const)(
  "homing bot rushes towards %s",
  (playableName: IndividualCharacterName) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        [playableName]: {
          type: "player",
          position: { x: 0, y: 0, z: 0 },
          config: {
            which: playableName,
          },
        },
        monster: {
          type: "monster",
          position: { x: 0, y: 3, z: 0 },
          config: {
            which: "homingBot",
            disabled: false,
            movement: "towards-tripped-on-axis-xy4",
          },
        },
      },
    });

    playGameThrough(gameState, {
      // this needs a long time now that the player gets invulnerability after dying for a few seconds
      until(gameState) {
        const currentPlayableItem = selectCurrentPlayableItem(gameState);
        if (currentPlayableItem!.type === "headOverHeels") {
          return currentPlayableItem?.state.head.lives === 7;
        }
        return currentPlayableItem?.state.lives === 7;
      },
    });
  },
);

test("monsters don't fall out of rooms via the doorways", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 4, y: 4, z: 0 },
        config: {
          which: "heels",
        },
      },
      monster: {
        type: "monster",
        // line up on half square to walk through the doorway:
        position: { x: 0.5, y: 4, z: 0 },
        config: {
          which: "skiHead",
          startDirection: "towards",
          disabled: false,
          movement: "back-forth",
          style: "greenAndPink",
        },
      },
      door: {
        type: "door",
        position: { x: 0, y: 0, z: 0 },
        config: {
          direction: "towards",
          toRoom: "secondRoom",
        },
      },
    },
  });
  playGameThrough(gameState, { until: 10_000 });

  const monsterPosition =
    gameState.characterRooms.heels?.items.monster.state.box;
  // test that the monster is still in the room:
  expect(monsterPosition?.z).toEqual(0); //didn't fall through the floor
  expect(monsterPosition?.y).toBeGreaterThan(0); //didn't leave through the door
});

test("disabled:until-player-near", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: {
          which: "heels",
        },
      },
      // just something realistic for the monster to stand on:
      toaster: {
        type: "deadlyBlock",
        position: { x: 4, y: 2, z: 0 },
        config: {
          style: "toaster",
        },
      },
      monster: {
        type: "monster",
        position: { x: 4, y: 2, z: 1 },
        config: {
          which: "cyberman",
          disabled: "until-player-near",
          movement: "towards-on-shortest-axis-xy4",
          startDirection: "left",
        },
      },
      switch: {
        type: "switch",

        position: { x: 8, y: 0, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: false,
          controls: [{ expectType: "monster", disabled: true }],
        },
      },
    },
  });

  const monsterStartPosition = itemState(gameState, "monster").box;

  // no input for a second to start:
  playGameThrough(gameState, {
    until: 1_000,
  });

  // should have stayed in the same place (player didn't go near)
  expect(itemState(gameState, "monster").box).toEqual(monsterStartPosition);
  expect(itemState<"monster">(gameState, "monster").disabled).toBe(true);

  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = "left";
    },
    until(gameState) {
      const monsterStartPositionUpdated = itemState(gameState, "monster").box;

      // continue until the monster has woken up and moved because player passed near
      return !xyzEqual(monsterStartPosition, monsterStartPositionUpdated);
    },
  });

  expect(itemState<"monster">(gameState, "monster").disabled).toBe(false);

  playGameThrough(gameState, {
    until(gameState) {
      // until hit the switch and monster is disabled again:
      const updatedState = itemState<"monster">(gameState, "monster");
      return updatedState.disabled;
    },
  });

  // move back right towards the monster but shouldn't re-enable it now:
  // - the "until-player-near" is a one-time event only
  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = "right";
    },
    until: 5_000,
  });

  expect(itemState<"monster">(gameState, "monster").disabled).toBe(true);
});

test.for([
  { disabled: "until-player-near", wakes: true },
  { disabled: true, wakes: false },
] as const)(
  "a cyberman set disabled $disabled, approached by the player, wakes and disables the toaster it stands on: $wakes",
  ({ disabled, wakes }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: 0, z: 0 },
          config: {
            which: "heels",
          },
        },
        toaster: {
          type: "deadlyBlock",
          position: { x: 4, y: 2, z: 0 },
          config: {
            style: "toaster",
          },
        },
        monster: {
          type: "monster",
          position: { x: 4, y: 2, z: 1 },
          config: {
            which: "cyberman",
            disabled,
            movement: "towards-on-shortest-axis-xy4",
            startDirection: "left",
          },
        },
      },
    });

    // walk past the cyberman, coming near it:
    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "left";
      },
      until: 3_000,
    });

    expect({
      disabled: itemState<"monster">(gameState, "monster").disabled,
      toasterDisabled: itemState<"deadlyBlock">(gameState, "toaster").disabled,
    }).toEqual({ disabled: !wakes, toasterDisabled: wakes });
  },
);

test.for([
  // default radius, 3 blocks:
  { disabled: "until-player-near", passAt: 2, wakes: true },
  // exactly on the edge of the square:
  { disabled: "until-player-near", passAt: 3, wakes: true },
  { disabled: "until-player-near", passAt: 4, wakes: false },
  {
    disabled: { type: "until-player-near", wakeIfNearRadius: 5 },
    passAt: 4,
    wakes: true,
  },
  {
    disabled: { type: "until-player-near", wakeIfNearRadius: 5 },
    passAt: 6,
    wakes: false,
  },
] as const)(
  "a cyberman set disabled $disabled, walked past $passAt blocks away, wakes: $wakes",
  ({ disabled, passAt, wakes }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: passAt, z: 0 },
          config: { which: "heels" },
        },
        monster: {
          type: "monster",
          position: { x: 4, y: 0, z: 0 },
          config: {
            which: "cyberman",
            disabled,
            movement: "towards-on-shortest-axis-xy4",
            startDirection: "left",
          },
        },
        // the far end of the walk, past the cyberman:
        end: {
          type: "block",
          position: { x: 7, y: passAt, z: 0 },
          config: { style: "artificial" },
        },
      },
    });

    const hasWoken: UntilFunction = (gameState) =>
      !itemState<"monster">(gameState, "monster").disabled;
    const hasWalkedPast = hasCollided("heels", "end");

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "left";
      },
      until: wakes ? hasWoken : hasWalkedPast,
      failAfter: wakes ? hasWalkedPast : hasWoken,
    });
  },
);

test.for([
  // closest approach is half a block inside the square's corner - a circle or
  // diamond of the same radius would not reach this far:
  {
    across: "inside",
    heelsStart: { x: 0, y: 5 },
    end: { x: 5, y: 0 },
    wakes: true,
  },
  // closest approach is half a block outside the square's corner:
  {
    across: "outside",
    heelsStart: { x: 0, y: 3 },
    end: { x: 3, y: 0 },
    wakes: false,
  },
] as const)(
  "a cyberman set disabled until-player-near, walked past diagonally just $across the corner of its square, wakes: $wakes",
  ({ heelsStart, end, wakes }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { ...heelsStart, z: 0 },
          config: { which: "heels" },
        },
        monster: {
          type: "monster",
          position: { x: 5, y: 5, z: 0 },
          config: {
            which: "cyberman",
            disabled: "until-player-near",
            movement: "towards-on-shortest-axis-xy4",
            startDirection: "left",
          },
        },
        // the far end of the walk, past the cyberman:
        end: {
          type: "block",
          position: { ...end, z: 0 },
          config: { style: "artificial" },
        },
      },
    });

    const hasWoken: UntilFunction = (gameState) =>
      !itemState<"monster">(gameState, "monster").disabled;
    const hasWalkedPast = hasCollided("heels", "end");

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "towardsLeft";
      },
      until: wakes ? hasWoken : hasWalkedPast,
      failAfter: wakes ? hasWalkedPast : hasWoken,
    });
  },
);

test.for([
  // default radius, 3 blocks:
  { movement: "towards-analogue", passAt: 2, moves: true },
  // exactly on the edge of the square:
  { movement: "towards-analogue", passAt: 3, moves: true },
  { movement: "towards-analogue", passAt: 4, moves: false },
  {
    movement: { type: "towards-analogue", walkTowardsRadius: 5 },
    passAt: 4,
    moves: true,
  },
  {
    movement: { type: "towards-analogue", walkTowardsRadius: 5 },
    passAt: 6,
    moves: false,
  },
] as const)(
  "a helicopter bug moving $movement, walked past $passAt blocks away, moves: $moves",
  ({ movement, passAt, moves }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: passAt, z: 0 },
          config: { which: "heels" },
        },
        monster: {
          type: "monster",
          position: { x: 4, y: 0, z: 0 },
          config: {
            which: "helicopterBug",
            disabled: false,
            movement,
          },
        },
        // the far end of the walk, past the bug:
        end: {
          type: "block",
          position: { x: 7, y: passAt, z: 0 },
          config: { style: "artificial" },
        },
      },
    });

    const bugStart = { ...itemState<"monster">(gameState, "monster").box };

    const hasMoved: UntilFunction = (gameState) =>
      !xyzEqual(itemState<"monster">(gameState, "monster").box, bugStart);
    const hasWalkedPast = hasCollided("heels", "end");

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "left";
      },
      until: moves ? hasMoved : hasWalkedPast,
      failAfter: moves ? hasWalkedPast : hasMoved,
    });
  },
);

test.for([
  // closest approach is half a block inside the square's corner - a circle or
  // diamond of the same radius would not reach this far:
  {
    across: "inside",
    heelsStart: { x: 0, y: 5 },
    end: { x: 5, y: 0 },
    moves: true,
  },
  // closest approach is half a block outside the square's corner:
  {
    across: "outside",
    heelsStart: { x: 0, y: 3 },
    end: { x: 3, y: 0 },
    moves: false,
  },
] as const)(
  "a helicopter bug moving towards-analogue, walked past diagonally just $across the corner of its square, moves: $moves",
  ({ heelsStart, end, moves }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { ...heelsStart, z: 0 },
          config: { which: "heels" },
        },
        monster: {
          type: "monster",
          position: { x: 5, y: 5, z: 0 },
          config: {
            which: "helicopterBug",
            disabled: false,
            movement: "towards-analogue",
          },
        },
        // the far end of the walk, past the bug:
        end: {
          type: "block",
          position: { ...end, z: 0 },
          config: { style: "artificial" },
        },
      },
    });

    const bugStart = { ...itemState<"monster">(gameState, "monster").box };

    const hasMoved: UntilFunction = (gameState) =>
      !xyzEqual(itemState<"monster">(gameState, "monster").box, bugStart);
    const hasWalkedPast = hasCollided("heels", "end");

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "towardsLeft";
      },
      until: moves ? hasMoved : hasWalkedPast,
      failAfter: moves ? hasWalkedPast : hasMoved,
    });
  },
);

test.for(["cyberman", "dalek"] as const)(
  "a %s woken by a switch disables the toaster it stands on only if it is a cyberman",
  (which) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: 0, z: 0 },
          config: {
            which: "heels",
          },
        },
        toaster: {
          type: "deadlyBlock",
          position: { x: 4, y: 4, z: 0 },
          config: {
            style: "toaster",
          },
        },
        monster: {
          type: "monster",
          position: { x: 4, y: 4, z: 1 },
          config:
            which === "cyberman" ?
              {
                which: "cyberman",
                disabled: true,
                movement: "towards-on-shortest-axis-xy4",
                startDirection: "left",
              }
            : {
                which: "dalek",
                disabled: true,
                movement: "patrol-randomly-diagonal",
              },
        },
        switch: {
          type: "switch",
          position: { x: 2, y: 0, z: 0 },
          config: {
            type: "in-room",
            initiallyOn: false,
            controls: [{ expectType: "monster", disabled: false }],
          },
        },
      },
    });

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "left";
      },
      until(gameState) {
        return !itemState<"monster">(gameState, "monster").disabled;
      },
    });

    expect(itemState<"deadlyBlock">(gameState, "toaster").disabled).toBe(
      which === "cyberman",
    );
  },
);

test.for([1, 2] as const)(
  "monster can walk onto the player and player loses a life (walking from block height %i)",
  (walkFromHeight) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        block: {
          type: "block",
          config: {
            style: "artificial",
            times: {
              x: 3,
            },
          },
          position: {
            x: 0,
            y: 0,
            z: walkFromHeight - 1,
          },
        },
        head: {
          type: "player",
          config: {
            which: "head",
          },
          position: {
            x: 3,
            y: 0,
            z: 0,
          },
        },
        skiHead: {
          type: "monster",
          config: {
            which: "skiHead",
            style: "greenAndPink",
            disabled: false,
            movement: "forwards",
            startDirection: "left",
          },
          position: {
            x: 0,
            y: 0,
            z: walkFromHeight,
          },
        },
        switch: {
          type: "switch",
          config: {
            initiallyOn: true,
            type: "in-room",
            controls: [],
          },
          position: {
            x: 7,
            y: 0,
            z: 0,
          },
        },
      },
    });

    const startingLives = headState(gameState).lives as number;

    playGameThrough(gameState, {
      until(gameState) {
        return headState(gameState).lives === startingLives - 1;
      },
      frameCallbacks(gameState) {
        if (
          headState(gameState).lives === startingLives &&
          !itemState<"switch">(gameState, "switch").isOn
        ) {
          expect.fail(
            "monster slid right over head and hit the switch without any lives being lost",
          );
        }
      },
      frameRate: { fps: [15] },
    });
  },
);

describedForAllFrameRates((frameRate) => {
  test("a monster walking into two cubes at once, against a wall, turns around once, as off a wall", () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          // well out of the monster's way:
          position: { x: 0, y: 7, z: 0 },
          config: { which: "heels" },
        },
        monster: {
          type: "monster",
          position: { x: 1, y: 3.5, z: 0 },
          config: {
            which: "turtle",
            disabled: false,
            movement: "back-forth",
            startDirection: "left",
          },
        },
        // 12px items, so placed flush against the wall and each other, across the monster's path:
        cube1: {
          type: "portableBlock",
          position: { x: 7.125, y: 3.125, z: 0 },
          config: { style: "cube" },
        },
        cube2: {
          type: "portableBlock",
          position: { x: 7.125, y: 3.875, z: 0 },
          config: { style: "cube" },
        },
      },
    });

    playGameThrough(gameState, {
      frameRate,
      until: (gameState) =>
        itemState<"monster">(gameState, "monster").facing.x < 0,
      failAfter: 10_000,
    });

    playGameThrough(gameState, {
      frameRate,
      forTime: 500,
      frameCallbacks(gameState) {
        // checked every frame, so a failure reports when it turned again:
        expect(
          itemState<"monster">(gameState, "monster").facing.x,
        ).toBeLessThan(0);
      },
    });
  });
});
