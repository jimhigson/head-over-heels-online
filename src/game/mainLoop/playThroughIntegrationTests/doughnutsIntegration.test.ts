import { beforeEach, expect, test } from "vitest";

import {
  type ItemsInTestRoomJson,
  secondRoomId,
  setUpBasicGame,
  type TestRoomId,
} from "../../../_testUtils/basicRoom";
import {
  headState,
  heelsState,
  item,
  itemState,
} from "../../../_testUtils/characterState";
import { describedForAllFrameRates } from "../../../_testUtils/describedForAllFrameRates";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import type { GameStateWithMockInput } from "../../../_testUtils/MockInputStateTracker";
import { playGameThrough } from "../../../_testUtils/playGameThrough";
import {
  hasItemOfTypeInRoom,
  itemIsInRoom,
  not,
} from "../../../_testUtils/playThroughUntilHelpers";
import type { FrameRateSpec } from "../../../_testUtils/testFrameRates";
import { pokeableToNumber } from "../../../model/itemInPlay/ItemStateMap";
import type { JsonItemUnion } from "../../../model/json/JsonItem";
import type { MonsterItemType } from "../../../model/json/MonsterItemType";
import { lengthXy, subXy, type Xy } from "../../../utils/vectors/vectors";

beforeEach(() => {
  resetStore();
});

/**
 * head, with a hooter and doughnuts stacked on him for him to pick up
 */
const headWithHooterAndDoughnuts = (
  /**
   * where head stands
   */
  { x, y }: Xy,
): ItemsInTestRoomJson => ({
  head: {
    type: "player",
    position: { x, y, z: 0 },
    config: { which: "head" },
  },
  hooter: {
    type: "pickup",
    position: { x, y, z: 1 },
    config: { gives: "hooter" },
  },
  doughnuts: {
    type: "pickup",
    position: { x, y, z: 2 },
    config: { gives: "doughnuts" },
  },
});

/**
 * head picks up the hooter and doughnuts stacked on him, fires a doughnut,
 * and plays on until it has hit something and gone
 */
const headCollectsAndFiresADoughnut = (
  gameState: GameStateWithMockInput,
  frameRate: FrameRateSpec,
) => {
  playGameThrough(gameState, {
    until(gs) {
      const head = headState(gs);
      return head.hasHooter && pokeableToNumber(head.doughnuts) > 0;
    },
    failAfter: 1_000,
    frameRate,
  });

  playGameThrough(gameState, {
    setupInitialInput(inputState) {
      inputState.mockPressing("fire");
    },
    until: hasItemOfTypeInRoom("firedDoughnut"),
    failAfter: 1_000,
    frameRate,
  });

  playGameThrough(gameState, {
    setupInitialInput(inputState) {
      inputState.mockNotPressing("fire");
    },
    until: not(hasItemOfTypeInRoom("firedDoughnut")),
    failAfter: 3_000,
    frameRate,
  });
};

describedForAllFrameRates((frameRate) => {
  test.for([
    { spikyBallY: 2, label: "from a distance" },
    { spikyBallY: 3, label: "from very close" },
  ])("fired doughnut can roll a spiky ball $label", ({ spikyBallY }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        ...headWithHooterAndDoughnuts({ x: 4, y: 4 }),
        spikyBall: {
          type: "slidingDeadly",
          position: { x: 4, y: spikyBallY, z: 0 },
          config: { style: "spikyBall", startingPhase: 1 },
        },
      },
    });

    playGameThrough(gameState, {
      until(gs) {
        const head = headState(gs);
        return head.hasHooter && pokeableToNumber(head.doughnuts) > 0;
      },
      frameRate,
    });

    const doughnutsBeforeFiring = pokeableToNumber(
      headState(gameState).doughnuts,
    );

    playGameThrough(gameState, {
      setupInitialInput(inputState) {
        inputState.mockPressing("fire");
      },

      until(gs) {
        return (
          pokeableToNumber(headState(gs).doughnuts) ===
          doughnutsBeforeFiring - 1
        );
      },
      frameRate,
    });

    // the doughnut was fired, so nothing failed to be used:
    expect(headState(gameState).abilityFailedToUseAtGameTime).toBeUndefined();

    playGameThrough(gameState, {
      setupInitialInput(inputState) {
        inputState.mockNotPressing("fire");
      },
      until(gs) {
        return itemState<"slidingDeadly">(gs, "spikyBall").box.y === 0;
      },
      frameRate,
    });
  });

  test.for<{
    monster: JsonItemUnion<TestRoomId>;
    walking: "at" | "away from";
    stops: boolean;
  }>([
    {
      monster: {
        type: "cyberman",
        position: { x: 4, y: 0, z: 0 },
        config: {
          locomotion: "towards-on-shortest-axis-xy4",
          direction: "away",
        },
      },
      walking: "at",
      stops: true,
    },
    {
      monster: {
        type: "emperorsGuardian",
        position: { x: 4, y: 0, z: 0 },
        config: {
          locomotion: {
            type: "towards-analogue-unless-planet-crowns",
            // from across the room:
            walkTowardsRadius: 8,
          },
        },
      },
      walking: "at",
      stops: false,
    },
    {
      monster: {
        type: "skiHead",
        position: { x: 4, y: 0, z: 0 },
        config: {
          locomotion: "forwards",
          direction: "away",
          style: "greenAndPink",
        },
      },
      walking: "at",
      stops: true,
    },
    {
      monster: {
        type: "skiHead",
        position: { x: 4, y: 5, z: 0 },
        config: {
          locomotion: "forwards",
          direction: "towards",
          style: "greenAndPink",
        },
      },
      walking: "away from",
      stops: true,
    },
  ])(
    "a doughnut Head fires at a $monster.type walking $walking him makes it stop, busy licking the doughnuts off its face: $stops",
    ({ monster, stops }) => {
      const gameState = setUpBasicGame({
        firstRoomItems: {
          ...headWithHooterAndDoughnuts({ x: 4, y: 7 }),
          monster,
        },
      });

      // the doughnut hits the monster:
      headCollectsAndFiresADoughnut(gameState, frameRate);

      const boxWhenHit = {
        ...itemState<MonsterItemType>(gameState, "monster").box,
      };

      playGameThrough(gameState, { forTime: 200, frameRate });

      expect({
        busyLicking: itemState<MonsterItemType>(gameState, "monster")
          .busyLickingDoughnutsOffFace,
        // a monster that stops is snapped to the pixel grid, so walking on
        // means moving at least a pixel:
        walkedOn:
          lengthXy(
            subXy(
              itemState<MonsterItemType>(gameState, "monster").box,
              boxWhenHit,
            ),
          ) >= 1,
      }).toEqual({ busyLicking: stops, walkedOn: !stops });
    },
  );

  test.for<{
    monster: JsonItemUnion<TestRoomId>;
    walking: "away from" | "towards";
    heelsY: number;
    stops: boolean;
  }>([
    {
      monster: {
        type: "cyberman",
        position: { x: 4, y: 1, z: 0 },
        config: {
          locomotion: "towards-on-shortest-axis-xy4",
          direction: "away",
        },
      },
      walking: "towards",
      heelsY: 7,
      stops: true,
    },
    {
      monster: {
        type: "emperorsGuardian",
        position: { x: 4, y: 1, z: 0 },
        config: {
          locomotion: {
            type: "towards-analogue-unless-planet-crowns",
            // from across the room:
            walkTowardsRadius: 8,
          },
        },
      },
      walking: "towards",
      heelsY: 7,
      stops: false,
    },
    {
      monster: {
        type: "cyberman",
        // right in front of the doughnut, so it is caught before reaching heels:
        position: { x: 4, y: 3.25, z: 0 },
        config: {
          locomotion: "towards-on-shortest-axis-xy4",
          direction: "towards",
        },
      },
      walking: "away from",
      heelsY: 0,
      stops: true,
    },
    {
      monster: {
        type: "emperorsGuardian",
        // right in front of the doughnut, since the guardian walks nearly as
        // fast as a doughnut flies:
        position: { x: 4, y: 3.25, z: 0 },
        config: {
          locomotion: {
            type: "towards-analogue-unless-planet-crowns",
            // from across the room:
            walkTowardsRadius: 8,
          },
        },
      },
      walking: "away from",
      heelsY: 0,
      stops: false,
    },
  ])(
    "a doughnut meeting a $monster.type walking $walking it makes it stop, busy licking the doughnuts off its face: $stops",
    ({ monster, heelsY, stops }) => {
      const gameState = setUpBasicGame({
        firstRoomItems: {
          // the monster walks towards heels:
          heels: {
            type: "player",
            position: { x: 4, y: heelsY, z: 0 },
            config: { which: "heels" },
          },
          monster,
          doughnut: {
            type: "firedDoughnut",
            position: { x: 4, y: 4, z: 0 },
            config: { direction: "towards" },
          },
        },
      });

      // the doughnut hits the monster, and is gone:
      playGameThrough(gameState, {
        until: not(hasItemOfTypeInRoom("firedDoughnut")),
        failAfter: 1_000,
        frameRate,
      });

      const boxWhenHit = {
        ...itemState<MonsterItemType>(gameState, "monster").box,
      };

      playGameThrough(gameState, { forTime: 200, frameRate });

      expect({
        busyLicking: itemState<MonsterItemType>(gameState, "monster")
          .busyLickingDoughnutsOffFace,
        // a monster that stops is snapped to the pixel grid, so walking on
        // means moving at least a pixel:
        walkedOn:
          lengthXy(
            subXy(
              itemState<MonsterItemType>(gameState, "monster").box,
              boxWhenHit,
            ),
          ) >= 1,
      }).toEqual({ busyLicking: stops, walkedOn: !stops });
    },
  );
});

test("head taps fire with no hooter and no doughnuts and fails to use the ability", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      head: {
        type: "player",
        position: { x: 4, y: 4, z: 0 },
        config: { which: "head" },
      },
    },
  });

  gameState.inputStateTracker.mockPressing("fire");
  playGameThrough(gameState);

  expect(headState(gameState).abilityFailedToUseAtGameTime).toBeCloseTo(
    // one frame in at 60fps default rate:
    1_000 / 60,
  );
});

test("head taps fire with a hooter but no doughnuts and fails to use the ability", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      head: {
        type: "player",
        position: { x: 4, y: 4, z: 0 },
        config: { which: "head" },
      },
      hooter: {
        type: "pickup",
        position: { x: 4, y: 4, z: 1 },
        config: { gives: "hooter" },
      },
    },
  });

  playGameThrough(gameState, {
    until: (gameState) => headState(gameState).hasHooter,
  });

  const fireStartTime = gameState.gameTime;
  gameState.inputStateTracker.mockPressing("fire");
  playGameThrough(gameState);

  expect(headState(gameState).abilityFailedToUseAtGameTime).toBeCloseTo(
    // one frame in at 60fps default rate:
    fireStartTime + 1_000 / 60,
  );
});

test("head taps fire with doughnuts but no hooter and fails to use the ability", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      head: {
        type: "player",
        position: { x: 4, y: 4, z: 0 },
        config: { which: "head" },
      },
      doughnuts: {
        type: "pickup",
        position: { x: 4, y: 4, z: 1 },
        config: { gives: "doughnuts" },
      },
    },
  });

  playGameThrough(gameState, {
    until: (gameState) => pokeableToNumber(headState(gameState).doughnuts) > 0,
  });

  const fireStartTime = gameState.gameTime;
  gameState.inputStateTracker.mockPressing("fire");
  playGameThrough(gameState);

  expect(headState(gameState).abilityFailedToUseAtGameTime).toBeCloseTo(
    // one frame in at 60fps default rate:
    fireStartTime + 1_000 / 60,
  );
});

test("heels taps fire and fails to use the ability", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 4, y: 4, z: 0 },
        config: { which: "heels" },
      },
    },
  });

  gameState.inputStateTracker.mockPressing("fire");
  playGameThrough(gameState);

  expect(heelsState(gameState).abilityFailedToUseAtGameTime).toBeCloseTo(
    // one frame in at 60fps default rate:
    1_000 / 60,
  );
});

test.for<{ obstacle: string; obstacleItems: ItemsInTestRoomJson }>([
  {
    // has to pass through head, or else head can collide with his own doughnut:
    obstacle: "Head",
    obstacleItems: {
      head: {
        type: "player",
        position: { x: 0.5, y: 3, z: 0 },
        config: { which: "head" },
      },
    },
  },
  {
    obstacle: "an oncoming fired doughnut",
    obstacleItems: {
      oncomingDoughnut: {
        type: "firedDoughnut",
        position: { x: 0.5, y: 5, z: 0 },
        config: { direction: "towards" },
      },
    },
  },
  {
    obstacle: "the stopAutowalk in front of a door",
    obstacleItems: {
      door: {
        type: "door",
        position: { x: 0, y: 2, z: 0 },
        config: { direction: "right", toRoom: secondRoomId },
      },
    },
  },
])("a fired doughnut flies on through $obstacle", ({ obstacleItems }) => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      // the game needs a player, so heels is in the room, out of the way:
      heels: {
        type: "player",
        position: { x: 7, y: 0, z: 0 },
        config: { which: "heels" },
      },
      doughnut: {
        type: "firedDoughnut",
        position: { x: 0.5, y: 0, z: 0 },
        config: { direction: "away" },
      },
      // beyond the obstacle, for the doughnut to hit:
      turtle: {
        type: "turtle",
        position: { x: 0.5, y: 7, z: 0 },
        config: {
          locomotion: "forwards",
          direction: "towards",
          disabled: true,
        },
      },
      ...obstacleItems,
    },
  });

  playGameThrough(gameState, {
    until: (gameState) =>
      itemState<"turtle">(gameState, "turtle").busyLickingDoughnutsOffFace,
    failAfter: not(itemIsInRoom("doughnut")),
  });
});

test("fired doughnut hitting side of a block that disappears when stood vanishes, the block does not disappear", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      // the game needs a player, so heels is in the room, out of the way:
      heels: {
        type: "player",
        position: { x: 7, y: 7, z: 0 },
        config: { which: "heels" },
      },
      doughnut: {
        type: "firedDoughnut",
        position: { x: 0, y: 1, z: 0 },
        config: { direction: "left" },
      },
      block: {
        type: "block",
        position: { x: 3, y: 1, z: 0 },
        config: { style: "organic", disappearing: true },
      },
    },
  });

  playGameThrough(gameState, {
    until: not(itemIsInRoom("doughnut")),
    failAfter: 2_000,
  });

  expect(item(gameState, "block")).toBeDefined();
});
