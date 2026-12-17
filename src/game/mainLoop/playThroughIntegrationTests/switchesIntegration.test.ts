import { beforeEach, describe, expect, test } from "vitest";

import { setUpBasicGame, type TestRoomId } from "../../../_testUtils/basicRoom";
import { heelsState, itemState } from "../../../_testUtils/characterState";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import { playGameThrough } from "../../../_testUtils/playGameThrough";
import { isSwitchedOn } from "../../../_testUtils/playThroughUntilHelpers";
import type {
  SwitchConfig,
  SwitchInRoomConfig,
} from "../../../model/json/SwitchConfig";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { oppositeDirection, tangentAxis } from "../../../utils/vectors/vectors";

beforeEach(() => {
  resetStore();
});

const setupWithSwitches = (
  switch1Config: SwitchConfig<TestRoomId, string>,
  switch2Config: SwitchConfig<TestRoomId, string>,
) => {
  return setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        // note - heels starts a little ahead of the block, to make it more likely
        // to fall off if the code is not working right
        position: { x: 0, y: 0, z: 0 },
        config: {
          which: "heels",
        },
      },

      switch1: {
        type: "switch",
        config: switch1Config,
        position: { x: 3, y: 0, z: 0 },
      },
      switch2: {
        type: "switch",
        config: switch2Config,
        position: { x: 3, y: 3, z: 0 },
      },
      block: {
        type: "block",
        position: { x: 3, y: 3, z: 3 },
        config: {
          style: "organic",
        },
      },
    },
  });
};

test("two switches can be ganged", () => {
  const gameState = setupWithSwitches(
    {
      type: "in-room",
      initiallyOn: true,
      controls: [
        {
          expectType: "switch",
          gang: true,
          itemIds: ["switch2"],
        },
      ],
    },
    {
      type: "in-room",
      initiallyOn: true,
      controls: [
        {
          expectType: "switch",
          gang: true,
          itemIds: ["switch"],
        },
      ],
    },
  );

  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      // heels runs into the joystick
      mockInputStateTracker.mockDirectionPressed = "left";

      const switch1State = itemState<"switch">(gameState, "switch1");
      const switch2State = itemState<"switch">(gameState, "switch2");
      // check initial state:
      expect(switch1State.isOn).toBe(true);
      expect(switch2State.isOn).toBe(true);
    },
    until(gameState) {
      const switch2State = itemState<"switch">(gameState, "switch2");

      // stop when charles has flipped the switch's setting, or we waited too long:
      return !switch2State.isOn || gameState.gameTime > 1_000;
    },
    frameRate: { fps: [20] },
  });

  const switch1State = itemState<"switch">(gameState, "switch1");
  const switch2State = itemState<"switch">(gameState, "switch2");
  expect(switch1State.isOn).toBe(false);
  expect(switch2State.isOn).toBe(false);
});

test("two switches can be ganged but opposite", () => {
  const gameState = setupWithSwitches(
    {
      type: "in-room",
      initiallyOn: true,
      controls: [
        {
          expectType: "switch",
          gang: false,
          itemIds: ["switch2"],
        },
      ],
    },
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        {
          expectType: "switch",
          gang: false,
          itemIds: ["switch"],
        },
      ],
    },
  );

  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      // heels runs into the joystick
      mockInputStateTracker.mockDirectionPressed = "left";

      const switch2State = itemState<"switch">(gameState, "switch2");
      // check initial state:
      expect(switch2State.isOn).toBe(false);
    },
    until(gameState) {
      const switch2State = itemState<"switch">(gameState, "switch2");
      // stop when charles has flipped the switch's setting
      return switch2State.isOn;
    },
  });

  const switch1State = itemState<"switch">(gameState, "switch1");
  const switch2State = itemState<"switch">(gameState, "switch2");
  expect(switch1State.isOn).toBe(false);
  expect(switch2State.isOn).toBe(true);
});

test("ganged switches fire their knock-on effects in a chain", () => {
  const gameState = setupWithSwitches(
    {
      type: "in-room",
      initiallyOn: true,
      controls: [
        {
          expectType: "switch",
          gang: false,
          itemIds: ["switch2"],
        },
      ],
    },
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        {
          expectType: "switch",
          gang: false,
          itemIds: ["switch"],
        },
        {
          expectType: "block",
          trueState: {
            disappearing: { on: "stand" },
          },
          falseState: {
            disappearing: null,
          },
          itemIds: ["block"],
        },
      ],
    },
  );

  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      // heels runs into the joystick
      mockInputStateTracker.mockDirectionPressed = "left";

      const switch2State = itemState<"block">(gameState, "block");
      // stop when charles has flipped the switch's setting
      expect(switch2State.disappearing).toBe(null);
    },
    until(gameState) {
      const blockState = itemState<"block">(gameState, "block");
      // stop when charles has flipped the switch's setting
      return blockState.disappearing?.on === "stand";
    },
  });
});

test("a flipped switch changes though it is already set as the switch flipping it, and flips its own target", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: { which: "heels" },
      },
      ball: {
        type: "ball",
        position: { x: 6, y: 6, z: 5 },
        config: {},
      },
      switch1: {
        type: "switch",
        position: { x: 6, y: 6, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: false,
          controls: [
            { expectType: "switch", flip: true, itemIds: ["switch2"] },
          ],
        },
      },
      switch2: {
        type: "switch",
        position: { x: 3, y: 3, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: true,
          controls: [
            { expectType: "switch", flip: true, itemIds: ["switch3"] },
          ],
        },
      },
      switch3: {
        type: "switch",
        position: { x: 3, y: 6, z: 0 },
        config: { type: "in-room", initiallyOn: true, controls: [] },
      },
    },
  });

  playGameThrough(gameState, {
    until: isSwitchedOn("switch1"),
    failAfter: 3_000,
  });

  expect({
    switch2: itemState<"switch">(gameState, "switch2").isOn,
    switch3: itemState<"switch">(gameState, "switch3").isOn,
  }).toEqual({ switch2: false, switch3: false });
});

describe("switching conveyors", () => {
  test.for([
    ["left", true],
    ["left", false],
    ["right", true],
    ["right", false],
    ["towards", true],
    ["towards", false],
    ["away", true],
    ["away", false],
  ] as const)(
    "switch reverses a conveyor (direction: %s, reverses: %s)",
    ([direction, reverses]) => {
      const axis = tangentAxis(direction);
      const positiveMovement = unitVectors[direction][axis] > 0;

      const gameState = setUpBasicGame({
        firstRoomItems: {
          heels: {
            type: "player",
            position: { x: 3, y: 3, z: 1 },
            config: {
              which: "heels",
            },
          },
          conveyor: {
            type: "conveyor",
            // a strip along the belt's run axis, positioned under heels and
            // long enough that she rides it without falling off (times may
            // only repeat on the run axis):
            position:
              axis === "x" ? { x: 1, y: 3, z: 0 } : { x: 3, y: 1, z: 0 },
            config:
              direction === "left" || direction === "right" ?
                { direction, times: { x: 6 } }
              : { direction, times: { y: 6 } },
          },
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
              controls: [{ expectType: "conveyor", reverses }],
            },
          },
        },
      });

      const startPos = heelsState(gameState).box[axis];

      playGameThrough(gameState, {
        until: 500,
      });

      const movedPositive = heelsState(gameState).box[axis] > startPos;
      expect(movedPositive).toBe(positiveMovement);

      playGameThrough(gameState, {
        until: 3_000,
      });

      const reversedDirection = oppositeDirection(direction);
      const expectedPositive =
        reverses ?
          unitVectors[reversedDirection][axis] > 0
        : unitVectors[direction][axis] > 0;
      const finalMovedPositive = heelsState(gameState).box[axis] > startPos;
      expect(finalMovedPositive).toBe(expectedPositive);
    },
  );

  test.for([
    { startsDisabled: false, disabled: true, expectedDisabledAfter: true },
    { startsDisabled: false, disabled: false, expectedDisabledAfter: false },
    { startsDisabled: true, disabled: true, expectedDisabledAfter: true },
    { startsDisabled: true, disabled: false, expectedDisabledAfter: false },
  ])(
    "switch disables a conveyor (startsDisabled: $startsDisabled, disabled: $disabled, expectedDisabledAfter: $expectedDisabledAfter)",
    ({ startsDisabled, disabled, expectedDisabledAfter }) => {
      const gameState = setUpBasicGame({
        firstRoomItems: {
          heels: {
            type: "player",
            position: { x: 3, y: 3, z: 1 },
            config: {
              which: "heels",
            },
          },
          conveyor: {
            type: "conveyor",
            position: { x: 2, y: 2, z: 0 },
            config: {
              direction: "left",
              times: { x: 4 },
              disabled: startsDisabled,
            },
          },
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
              controls: [{ expectType: "conveyor", disabled }],
            },
          },
        },
      });

      const conveyorState = () => itemState<"conveyor">(gameState, "conveyor");
      const switchState = () => itemState<"switch">(gameState, "switch");

      expect(conveyorState().disabled).toBe(startsDisabled);

      playGameThrough(gameState, {
        until(gameState) {
          return switchState().isOn || gameState.gameTime > 3_000;
        },
      });

      expect(switchState().isOn).toBe(true);
      expect(conveyorState().disabled).toBe(expectedDisabledAfter);
    },
  );
});

test.for([
  {
    name: "a ring (each switches the next)",
    controlsBySwitch: {
      switch1: [{ expectType: "switch", gang: true, itemIds: ["switch2"] }],
      switch2: [{ expectType: "switch", gang: true, itemIds: ["switch3"] }],
      switch3: [{ expectType: "switch", gang: true, itemIds: ["switch1"] }],
    },
  },
  {
    name: "a gang (each switches every switch)",
    controlsBySwitch: {
      switch1: [{ expectType: "switch", gang: true }],
      switch2: [{ expectType: "switch", gang: true }],
      switch3: [{ expectType: "switch", gang: true }],
    },
  },
] satisfies Array<{
  name: string;
  controlsBySwitch: Record<
    "switch1" | "switch2" | "switch3",
    SwitchInRoomConfig<TestRoomId, string>["controls"]
  >;
}>)(
  "flipping one of three switches in $name flips the other two",
  ({ controlsBySwitch }) => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        heels: {
          type: "player",
          position: { x: 0, y: 0, z: 0 },
          config: { which: "heels" },
        },
        ball: {
          type: "ball",
          position: { x: 6, y: 6, z: 5 },
          config: {},
        },
        switch1: {
          type: "switch",
          position: { x: 6, y: 6, z: 0 },
          config: {
            type: "in-room",
            initiallyOn: false,
            controls: controlsBySwitch.switch1,
          },
        },
        switch2: {
          type: "switch",
          position: { x: 2, y: 2, z: 0 },
          config: {
            type: "in-room",
            initiallyOn: false,
            controls: controlsBySwitch.switch2,
          },
        },
        switch3: {
          type: "switch",
          position: { x: 2, y: 5, z: 0 },
          config: {
            type: "in-room",
            initiallyOn: false,
            controls: controlsBySwitch.switch3,
          },
        },
      },
    });

    playGameThrough(gameState, {
      until: (gameState) =>
        itemState<"switch">(gameState, "switch1").isOn ||
        gameState.gameTime > 3_000,
    });

    expect([
      itemState<"switch">(gameState, "switch1").isOn,
      itemState<"switch">(gameState, "switch2").isOn,
      itemState<"switch">(gameState, "switch3").isOn,
    ]).toEqual([true, true, true]);
  },
);
