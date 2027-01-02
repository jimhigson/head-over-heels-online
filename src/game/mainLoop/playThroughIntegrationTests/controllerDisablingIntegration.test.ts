import { beforeEach, expect, test } from "vitest";

import {
  type ItemsInTestRoomJson,
  setUpBasicGame,
  type TestRoomId,
} from "../../../_testUtils/basicRoom";
import { item, itemState } from "../../../_testUtils/characterState";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import type { MockInputStateTracker } from "../../../_testUtils/MockInputStateTracker";
import { playGameThrough } from "../../../_testUtils/playGameThrough";
import {
  isStandingOn,
  isSwitchedOn,
  not,
} from "../../../_testUtils/playThroughUntilHelpers";
import type { SwitchConfig } from "../../../model/json/SwitchConfig";
import type { SwitchItemModificationUnion } from "../../../model/json/SwitchItemModificationUnion";
import type { MirrorOrientation } from "../../../model/MirrorOrientation";
import { unitVectors } from "../../../utils/vectors/unitVectors";

beforeEach(() => {
  resetStore();
});

/**
 * a ball falls onto the `controller` switch, toggling it
 */
const setUpBallDroppedOntoController = (
  controllerConfig: SwitchConfig<TestRoomId, string>,
  otherItems: ItemsInTestRoomJson,
) =>
  setUpBasicGame({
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
      controller: {
        type: "switch",
        position: { x: 6, y: 6, z: 0 },
        config: controllerConfig,
      },
      ...otherItems,
    },
  });

test("a switch can disable another switch", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        { expectType: "switch", disabled: true, itemIds: ["targetSwitch"] },
      ],
    },
    {
      targetSwitch: {
        type: "switch",
        position: { x: 2, y: 2, z: 0 },
        config: { type: "in-room", initiallyOn: true, controls: [] },
      },
    },
  );

  playGameThrough(gameState, {
    until: (gameState) =>
      itemState<"switch">(gameState, "controller").isOn ||
      gameState.gameTime > 3_000,
  });

  expect(itemState<"switch">(gameState, "targetSwitch").disabled).toBe(true);
});

test("a switch can enable a switch that starts disabled", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        { expectType: "switch", disabled: false, itemIds: ["targetSwitch"] },
      ],
    },
    {
      targetSwitch: {
        type: "switch",
        position: { x: 2, y: 2, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: true,
          disabled: true,
          controls: [],
        },
      },
    },
  );

  playGameThrough(gameState, {
    until: (gameState) =>
      itemState<"switch">(gameState, "controller").isOn ||
      gameState.gameTime > 3_000,
  });

  expect(itemState<"switch">(gameState, "targetSwitch").disabled).toBe(false);
});

test.for<{
  control: SwitchItemModificationUnion<TestRoomId, string>;
  target: ItemsInTestRoomJson[string];
}>([
  {
    control: { expectType: "emitter", disabled: false, itemIds: ["target"] },
    target: {
      type: "emitter",
      position: { x: 2, y: 2, z: 5 },
      config: {
        emits: { type: "portableBlock", config: { style: "cube" } },
        period: 500,
        maximum: 1,
        disabled: true,
      },
    },
  },
  {
    control: { expectType: "joystick", disabled: false, itemIds: ["target"] },
    target: {
      type: "joystick",
      position: { x: 2, y: 2, z: 0 },
      config: { disabled: true },
    },
  },
  {
    control: { expectType: "lift", disabled: false, itemIds: ["target"] },
    target: {
      type: "lift",
      position: { x: 2, y: 2, z: 0 },
      config: { bottom: 0, top: 2, direction: "up", disabled: true },
    },
  },
])(
  "a switch can enable a $control.expectType that starts disabled",
  ({ control, target }) => {
    const gameState = setUpBallDroppedOntoController(
      { type: "in-room", initiallyOn: false, controls: [control] },
      { target },
    );

    playGameThrough(gameState, {
      until: isSwitchedOn("controller"),
      failAfter: 3_000,
    });

    expect(
      itemState<"emitter" | "joystick" | "lift">(gameState, "target").disabled,
    ).toBe(false);
  },
);

test("a joystick disabled while it is being pushed is no longer pushed", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        { expectType: "joystick", disabled: true, itemIds: ["joystick"] },
      ],
    },
    {
      joystick: {
        type: "joystick",
        position: { x: 1, y: 0, z: 0 },
        config: {},
      },
    },
  );

  // heels walks into the joystick, and keeps pushing it
  const setupInitialInput = (mockInputStateTracker: MockInputStateTracker) => {
    mockInputStateTracker.mockDirectionPressed = "left";
  };
  playGameThrough(gameState, {
    setupInitialInput,
    until: (gameState) =>
      itemState<"joystick">(gameState, "joystick").lastPushDirection !==
      undefined,
    failAfter: 3_000,
  });
  playGameThrough(gameState, {
    setupInitialInput,
    until: isSwitchedOn("controller"),
    failAfter: 3_000,
  });
  playGameThrough(gameState, { setupInitialInput, forTime: 100 });

  expect(
    itemState<"joystick">(gameState, "joystick").lastPushDirection,
  ).toBeUndefined();
});

test("a disabled switch can't be toggled", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      disabled: true,
      controls: [],
    },
    {},
  );

  playGameThrough(gameState, { until: 3_000 });

  expect(itemState<"switch">(gameState, "controller").isOn).toBe(false);
});

test("a disabled switch isn't switched by a ganged switch", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [{ expectType: "switch", gang: true, itemIds: ["ganged"] }],
    },
    {
      ganged: {
        type: "switch",
        position: { x: 2, y: 2, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: false,
          disabled: true,
          controls: [],
        },
      },
    },
  );

  playGameThrough(gameState, {
    until: (gameState) =>
      itemState<"switch">(gameState, "controller").isOn ||
      gameState.gameTime > 3_000,
  });

  expect(itemState<"switch">(gameState, "ganged").isOn).toBe(false);
});

test("a switch can disable a button", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        { expectType: "button", disabled: true, itemIds: ["targetButton"] },
      ],
    },
    {
      targetButton: {
        type: "button",
        position: { x: 2, y: 2, z: 0 },
        config: { type: "in-room", controls: [] },
      },
    },
  );

  playGameThrough(gameState, {
    until: (gameState) =>
      itemState<"switch">(gameState, "controller").isOn ||
      gameState.gameTime > 3_000,
  });

  expect(itemState<"button">(gameState, "targetButton").disabled).toBe(true);
});

test("a disabled button can't be pressed", () => {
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
      button: {
        type: "button",
        position: { x: 6, y: 6, z: 0 },
        config: { type: "in-room", disabled: true, controls: [] },
      },
    },
  });

  playGameThrough(gameState, { until: 3_000 });

  expect(itemState<"button">(gameState, "button").pressed).toBe(false);
});

test.for([
  ["clockwise", "awayLeft", "awayRight"],
  ["anticlockwise", "awayRight", "awayLeft"],
] as const)(
  "a switch rotates a mirror %s from %s to %s",
  ([rotates, startOrientation, expectedOrientation]: readonly [
    "anticlockwise" | "clockwise",
    MirrorOrientation,
    MirrorOrientation,
  ]) => {
    const gameState = setUpBallDroppedOntoController(
      {
        type: "in-room",
        initiallyOn: false,
        controls: [{ expectType: "mirror", rotates, itemIds: ["mirror"] }],
      },
      {
        mirror: {
          type: "mirror",
          position: { x: 2, y: 5, z: 0 },
          config: { orientation: startOrientation },
        },
      },
    );

    playGameThrough(gameState, {
      until: (gameState) =>
        itemState<"switch">(gameState, "controller").isOn ||
        gameState.gameTime > 3_000,
    });

    expect(itemState<"mirror">(gameState, "mirror")).toMatchObject({
      orientation: expectedOrientation,
      rotates,
    });
  },
);

test("a timer rotates a mirror the same way every time it changes setting", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: { which: "heels" },
      },
      timer: {
        type: "timer",
        position: { x: 7, y: 7, z: 0 },
        config: {
          initiallyOn: false,
          period: 500,
          controls: [
            {
              expectType: "mirror",
              rotates: "clockwise",
              itemIds: ["mirror"],
            },
          ],
        },
      },
      mirror: {
        type: "mirror",
        position: { x: 2, y: 5, z: 0 },
        config: { orientation: "awayLeft" },
      },
    },
  });

  playGameThrough(gameState, {
    until: (gameState) => itemState<"timer">(gameState, "timer").isOn,
    failAfter: 2_000,
  });
  expect(itemState<"mirror">(gameState, "mirror")).toMatchObject({
    orientation: "awayRight",
    rotates: "clockwise",
  });

  playGameThrough(gameState, {
    until: (gameState) => !itemState<"timer">(gameState, "timer").isOn,
    failAfter: 2_000,
  });
  expect(itemState<"mirror">(gameState, "mirror")).toMatchObject({
    orientation: "awayLeft",
    rotates: "clockwise",
  });
});

test("a controls entry that gives a mirror no rotation leaves it as it is", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: { which: "heels" },
      },
      timer: {
        type: "timer",
        position: { x: 7, y: 7, z: 0 },
        config: {
          initiallyOn: false,
          period: 500,
          controls: [{ expectType: "mirror", itemIds: ["mirror"] }],
        },
      },
      mirror: {
        type: "mirror",
        position: { x: 2, y: 5, z: 0 },
        config: { orientation: "awayLeft" },
      },
    },
  });

  playGameThrough(gameState, {
    until: (gameState) => itemState<"timer">(gameState, "timer").isOn,
    failAfter: 2_000,
  });

  expect(itemState<"mirror">(gameState, "mirror").orientation).toBe("awayLeft");
});

test("a switch can disable itself", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        { expectType: "switch", disabled: true, itemIds: ["controller"] },
      ],
    },
    {},
  );

  playGameThrough(gameState, {
    until: (gameState) =>
      itemState<"switch">(gameState, "controller").isOn ||
      gameState.gameTime > 3_000,
  });

  expect(itemState<"switch">(gameState, "controller").disabled).toBe(true);
});

test("a switch switched by a ganged switch can disable the switch that switched it", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [{ expectType: "switch", gang: true, itemIds: ["ganged"] }],
    },
    {
      ganged: {
        type: "switch",
        position: { x: 2, y: 2, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: false,
          controls: [
            { expectType: "switch", disabled: true, itemIds: ["controller"] },
          ],
        },
      },
    },
  );

  playGameThrough(gameState, {
    until: (gameState) =>
      itemState<"switch">(gameState, "controller").isOn ||
      gameState.gameTime > 3_000,
  });

  expect(itemState<"switch">(gameState, "controller").disabled).toBe(true);
});

test("a switch turning on can make a block that disappears when stood on stable", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        { expectType: "block", disappearing: false, itemIds: ["block"] },
      ],
    },
    {
      // beside heels, for her to jump onto:
      block: {
        type: "block",
        position: { x: 1, y: 0, z: 0 },
        config: { style: "organic", disappearing: true },
      },
    },
  );

  playGameThrough(gameState, {
    until: isSwitchedOn("controller"),
    failAfter: 3_000,
  });

  expect(itemState<"block">(gameState, "block").disappearing).toBe(false);

  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = "left";
      mockInputStateTracker.mockPressing("jump");
    },
    tearDownInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = undefined;
      mockInputStateTracker.mockNotPressing("jump");
    },
    until: isStandingOn("heels", "block"),
    failAfter: 2_000,
  });

  // standing on it didn't make it disappear:
  expect(item(gameState, "block")).toBeDefined();
});

test("a switch turning off gives a block the disappearing it doesn't give for on", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: true,
      controls: [
        { expectType: "block", disappearing: false, itemIds: ["block"] },
      ],
    },
    {
      block: {
        type: "block",
        position: { x: 2, y: 2, z: 0 },
        config: { style: "organic" },
      },
    },
  );

  playGameThrough(gameState, {
    until: not(isSwitchedOn("controller")),
    failAfter: 3_000,
  });

  expect(itemState<"block">(gameState, "block").disappearing).toBe(true);
});

test("a switch can enable and switch a switch at once", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        {
          expectType: "switch",
          gang: true,
          disabled: false,
          itemIds: ["targetSwitch"],
        },
      ],
    },
    {
      targetSwitch: {
        type: "switch",
        position: { x: 2, y: 2, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: false,
          disabled: true,
          controls: [],
        },
      },
    },
  );

  playGameThrough(gameState, {
    until: isSwitchedOn("controller"),
    failAfter: 3_000,
  });

  expect(itemState<"switch">(gameState, "targetSwitch")).toMatchObject({
    isOn: true,
    disabled: false,
  });
});

test("a monster a switch's state enables is recorded as having ever been enabled", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        {
          expectType: "dalek",
          trueState: { disabled: false },
          itemIds: ["dalek"],
        },
      ],
    },
    {
      dalek: {
        type: "dalek",
        position: { x: 2, y: 2, z: 0 },
        config: { disabled: true, locomotion: "patrol-randomly-diagonal" },
      },
    },
  );

  playGameThrough(gameState, {
    until: isSwitchedOn("controller"),
    failAfter: 3_000,
  });

  expect(itemState<"dalek">(gameState, "dalek").everEnabled).toBe(true);
});

test("a switch's state turns a monster to face the direction it names", () => {
  const gameState = setUpBallDroppedOntoController(
    {
      type: "in-room",
      initiallyOn: false,
      controls: [
        {
          expectType: "computerBot",
          trueState: { direction: "left" },
          itemIds: ["computerBot"],
        },
      ],
    },
    {
      computerBot: {
        type: "computerBot",
        position: { x: 2, y: 2, z: 0 },
        config: {
          disabled: true,
          locomotion: "patrol-randomly-xy4-and-reverse",
          direction: "away",
        },
      },
    },
  );

  playGameThrough(gameState, {
    until: isSwitchedOn("controller"),
    failAfter: 3_000,
  });

  expect(itemState<"computerBot">(gameState, "computerBot").direction).toEqual(
    unitVectors.left,
  );
});
