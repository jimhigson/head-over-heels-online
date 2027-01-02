import { beforeEach, expect, test } from "vitest";

import {
  basicCampaign,
  setUpBasicGame,
  setupGameForCampaign,
} from "../../../_testUtils/basicRoom";
import { headState, itemState } from "../../../_testUtils/characterState";
import { describedForAllFrameRates } from "../../../_testUtils/describedForAllFrameRates";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import type { GameStateWithMockInput } from "../../../_testUtils/MockInputStateTracker";
import {
  playGameThrough,
  type UntilFunction,
} from "../../../_testUtils/playGameThrough";
import {
  hasCollided,
  isSwitchedOn,
} from "../../../_testUtils/playThroughUntilHelpers";
import type { IndividualCharacterName } from "../../../model/modelTypes";
import { store } from "../../../store/store";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import {
  nonZeroVectorClosestDirectionXy4,
  rotateDirectionXy4,
  xyzEqual,
} from "../../../utils/vectors/vectors";
import { selectCurrentPlayableItem } from "../../gameState/gameStateSelectors/selectPlayableItem";
import { loadGameState } from "../../gameState/loadGameState";
import { createSavedGame } from "../../gameState/saving/createSavedGame";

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
          type: "homingBot",
          position: { x: 0, y: 3, z: 0 },
          config: {
            disabled: false,
            locomotion: "towards-tripped-on-axis-xy4",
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
        type: "skiHead",
        // line up on half square to walk through the doorway:
        position: { x: 0.5, y: 4, z: 0 },
        config: {
          direction: "towards",
          disabled: false,
          locomotion: "back-forth",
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

test("disabled, waking on player-near", () => {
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
        type: "cyberman",
        position: { x: 4, y: 2, z: 1 },
        config: {
          disabled: true,
          wakesOn: "player-near",
          locomotion: "towards-on-shortest-axis-xy4",
          direction: "left",
        },
      },
      switch: {
        type: "switch",

        position: { x: 8, y: 0, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: false,
          controls: [{ expectType: "cyberman", disabled: true }],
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
  expect(itemState<"cyberman">(gameState, "monster").disabled).toBe(true);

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

  expect(itemState<"cyberman">(gameState, "monster").disabled).toBe(false);

  playGameThrough(gameState, {
    until(gameState) {
      // until hit the switch and monster is disabled again:
      const updatedState = itemState<"cyberman">(gameState, "monster");
      return updatedState.disabled;
    },
  });

  // move back right towards the monster but shouldn't re-enable it now:
  // - waking on "player-near" is a one-time event only
  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = "right";
    },
    until: 5_000,
  });

  expect(itemState<"cyberman">(gameState, "monster").disabled).toBe(true);
});

test.for([
  { wakesOn: "player-near", wakes: true },
  { wakesOn: undefined, wakes: false },
] as const)(
  "a cyberman set disabled, waking on $wakesOn, approached by the player, wakes and disables the toaster it stands on: $wakes",
  ({ wakesOn, wakes }) => {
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
          type: "cyberman",
          position: { x: 4, y: 2, z: 1 },
          config: {
            disabled: true,
            wakesOn,
            locomotion: "towards-on-shortest-axis-xy4",
            direction: "left",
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
      disabled: itemState<"cyberman">(gameState, "monster").disabled,
      toasterDisabled: itemState<"deadlyBlock">(gameState, "toaster").disabled,
    }).toEqual({ disabled: !wakes, toasterDisabled: wakes });
  },
);

test.for([
  // default radius, 3 blocks:
  { wakesOn: "player-near", passAt: 2, wakes: true },
  // exactly on the edge of the square:
  { wakesOn: "player-near", passAt: 3, wakes: true },
  { wakesOn: "player-near", passAt: 4, wakes: false },
  {
    wakesOn: { type: "player-near", radius: 5 },
    passAt: 4,
    wakes: true,
  },
  {
    wakesOn: { type: "player-near", radius: 5 },
    passAt: 6,
    wakes: false,
  },
] as const)(
  "a cyberman set disabled, waking on $wakesOn, walked past $passAt blocks away, wakes: $wakes",
  ({ wakesOn, passAt, wakes }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: passAt, z: 0 },
          config: { which: "heels" },
        },
        monster: {
          type: "cyberman",
          position: { x: 4, y: 0, z: 0 },
          config: {
            disabled: true,
            wakesOn,
            locomotion: "towards-on-shortest-axis-xy4",
            direction: "left",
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
      !itemState<"cyberman">(gameState, "monster").disabled;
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
  "a cyberman set disabled, waking on player-near, walked past diagonally just $across the corner of its square, wakes: $wakes",
  ({ heelsStart, end, wakes }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { ...heelsStart, z: 0 },
          config: { which: "heels" },
        },
        monster: {
          type: "cyberman",
          position: { x: 5, y: 5, z: 0 },
          config: {
            disabled: true,
            wakesOn: "player-near",
            locomotion: "towards-on-shortest-axis-xy4",
            direction: "left",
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
      !itemState<"cyberman">(gameState, "monster").disabled;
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
  { locomotion: "towards-analogue", passAt: 2, moves: true },
  // exactly on the edge of the square:
  { locomotion: "towards-analogue", passAt: 3, moves: true },
  { locomotion: "towards-analogue", passAt: 4, moves: false },
  {
    locomotion: { type: "towards-analogue", walkTowardsRadius: 5 },
    passAt: 4,
    moves: true,
  },
  {
    locomotion: { type: "towards-analogue", walkTowardsRadius: 5 },
    passAt: 6,
    moves: false,
  },
] as const)(
  "a helicopter bug moving $locomotion, walked past $passAt blocks away, moves: $moves",
  ({ locomotion, passAt, moves }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: passAt, z: 0 },
          config: { which: "heels" },
        },
        monster: {
          type: "helicopterBug",
          position: { x: 4, y: 0, z: 0 },
          config: {
            disabled: false,
            locomotion,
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

    const bugStart = {
      ...itemState<"helicopterBug">(gameState, "monster").box,
    };

    const hasMoved: UntilFunction = (gameState) =>
      !xyzEqual(itemState<"helicopterBug">(gameState, "monster").box, bugStart);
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
          type: "helicopterBug",
          position: { x: 5, y: 5, z: 0 },
          config: {
            disabled: false,
            locomotion: "towards-analogue",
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

    const bugStart = {
      ...itemState<"helicopterBug">(gameState, "monster").box,
    };

    const hasMoved: UntilFunction = (gameState) =>
      !xyzEqual(itemState<"helicopterBug">(gameState, "monster").box, bugStart);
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

test.for([
  {
    type: "cyberman",
    config: {
      disabled: true,
      locomotion: "towards-on-shortest-axis-xy4",
      direction: "left",
    },
  },
  {
    type: "dalek",
    config: { disabled: true, locomotion: "patrol-randomly-diagonal" },
  },
] as const)(
  "a $type woken by a switch disables the toaster it stands on only if it is a cyberman",
  (monster) => {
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
        monster: { ...monster, position: { x: 4, y: 4, z: 1 } },
        switch: {
          type: "switch",
          position: { x: 2, y: 0, z: 0 },
          config: {
            type: "in-room",
            initiallyOn: false,
            controls: [{ expectType: monster.type, disabled: false }],
          },
        },
      },
    });

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "left";
      },
      until(gameState) {
        return !itemState<typeof monster.type>(gameState, "monster").disabled;
      },
    });

    expect(itemState<"deadlyBlock">(gameState, "toaster").disabled).toBe(
      monster.type === "cyberman",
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
          type: "skiHead",
          config: {
            style: "greenAndPink",
            disabled: false,
            locomotion: "forwards",
            direction: "left",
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
          type: "turtle",
          position: { x: 1, y: 3.5, z: 0 },
          config: {
            disabled: false,
            locomotion: "back-forth",
            direction: "left",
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
        itemState<"turtle">(gameState, "monster").direction.x < 0,
      failAfter: 10_000,
    });

    playGameThrough(gameState, {
      frameRate,
      forTime: 500,
      frameCallbacks(gameState) {
        // checked every frame, so a failure reports when it turned again:
        expect(
          itemState<"turtle">(gameState, "monster").direction.x,
        ).toBeLessThan(0);
      },
    });
  });
});

test.for(["clockwise", "anticlockwise"] as const)(
  "a switch sends a turtle round %s",
  (sense: "anticlockwise" | "clockwise") => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: 0, z: 0 },
          config: { which: "heels" },
        },
        // falls onto the switch, turning it on:
        ball: {
          type: "ball",
          position: { x: 6, y: 6, z: 5 },
          config: {},
        },
        switch: {
          type: "switch",
          position: { x: 6, y: 6, z: 0 },
          config: {
            type: "in-room",
            initiallyOn: false,
            controls: [{ expectType: "turtle", sense, itemIds: ["turtle"] }],
          },
        },
        turtle: {
          type: "turtle",
          position: { x: 3, y: 3, z: 0 },
          config: {
            // goes round the other way until the switch is on:
            locomotion: sense === "clockwise" ? "anticlockwise" : "clockwise",
            direction: "away",
          },
        },
      },
    });
    const hasTurned: UntilFunction = (gameState) =>
      !xyzEqual(
        itemState<"turtle">(gameState, "turtle").direction,
        unitVectors.away,
      );

    playGameThrough(gameState, {
      until: isSwitchedOn("switch"),
      failAfter: hasTurned,
    });

    playGameThrough(gameState, { until: hasTurned, failAfter: 10_000 });

    expect(
      nonZeroVectorClosestDirectionXy4(
        itemState<"turtle">(gameState, "turtle").direction,
      ),
    ).toBe(rotateDirectionXy4("away", sense));
  },
);

test("a turtle a switch sent round the other way still goes that way once saved and loaded", () => {
  const campaign = basicCampaign({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: { which: "heels" },
      },
      // falls onto the switch, turning it on:
      ball: {
        type: "ball",
        position: { x: 6, y: 6, z: 5 },
        config: {},
      },
      switch: {
        type: "switch",
        position: { x: 6, y: 6, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: false,
          controls: [
            {
              expectType: "turtle",
              sense: "anticlockwise",
              itemIds: ["turtle"],
            },
          ],
        },
      },
      turtle: {
        type: "turtle",
        position: { x: 3, y: 3, z: 0 },
        config: { locomotion: "clockwise", direction: "away" },
      },
    },
  });
  const gameState = setupGameForCampaign(campaign);
  const hasTurned: UntilFunction = (gameState) =>
    !xyzEqual(
      itemState<"turtle">(gameState, "turtle").direction,
      unitVectors.away,
    );

  playGameThrough(gameState, {
    until: isSwitchedOn("switch"),
    failAfter: hasTurned,
  });

  const loadedGameState = loadGameState({
    campaign,
    inputStateTracker: gameState.inputStateTracker,
    savedGame: createSavedGame(gameState, store.getState()),
  }) as GameStateWithMockInput;

  playGameThrough(loadedGameState, { until: hasTurned, failAfter: 10_000 });

  expect(
    nonZeroVectorClosestDirectionXy4(
      itemState<"turtle">(loadedGameState, "turtle").direction,
    ),
  ).toBe(rotateDirectionXy4("away", "anticlockwise"));
});
