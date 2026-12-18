import { expect, test } from "vitest";

import { migrateDisappearingConfigInPlace, type RoomInFormat5 } from "./6";

test.for([
  { on: "stand" },
  { on: "touch" },
  { on: "stand", byType: ["head", "heels", "headOverHeels"] },
])("a v27 item disappearing %o disappears", (disappearing) => {
  const room: RoomInFormat5 = {
    id: "room",
    planet: "blacktooth",
    color: { hue: "cyan", shade: "basic" },
    items: {
      block: {
        type: "block",
        position: { x: 0, y: 0, z: 0 },
        config: { style: "organic", disappearing },
      },
    },
  };

  migrateDisappearingConfigInPlace(room);

  expect(room.items["block"]?.config).toEqual({
    style: "organic",
    disappearing: true,
  });
});

test("an item that doesn't disappear is unchanged", () => {
  const room: RoomInFormat5 = {
    id: "room",
    planet: "blacktooth",
    color: { hue: "cyan", shade: "basic" },
    items: {
      block: {
        type: "block",
        position: { x: 0, y: 0, z: 0 },
        config: { style: "organic" },
      },
    },
  };

  migrateDisappearingConfigInPlace(room);

  expect(room.items["block"]?.config).toEqual({ style: "organic" });
});

test.for([
  { disappearing: null, becomes: false },
  { disappearing: { on: "stand" }, becomes: true },
] as const)(
  "a controls entry's disappearing $disappearing becomes $becomes",
  ({ disappearing, becomes }) => {
    const room: RoomInFormat5 = {
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        s: {
          type: "switch",
          position: { x: 0, y: 0, z: 0 },
          config: {
            initiallyOn: false,
            controls: [{ expectType: "block", itemIds: ["b"], disappearing }],
          },
        },
      },
    };
    migrateDisappearingConfigInPlace(room);

    expect(room.items["s"]?.config).toEqual({
      initiallyOn: false,
      controls: [
        { expectType: "block", itemIds: ["b"], disappearing: becomes },
      ],
    });
  },
);

test.for([
  { disappearing: null, becomes: false },
  { disappearing: { on: "stand" }, becomes: true },
  { disappearing: { on: "touch" }, becomes: true },
] as const)(
  "a controller state's disappearing $disappearing becomes $becomes",
  ({ disappearing, becomes }) => {
    const room: RoomInFormat5 = {
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        s: {
          type: "switch",
          position: { x: 0, y: 0, z: 0 },
          config: {
            initiallyOn: false,
            controls: [
              {
                expectType: "block",
                trueState: { disappearing },
                falseState: { disappearing },
              },
            ],
          },
        },
      },
    };
    migrateDisappearingConfigInPlace(room);

    expect(room.items["s"]?.config).toEqual({
      initiallyOn: false,
      controls: [
        {
          expectType: "block",
          trueState: { disappearing: becomes },
          falseState: { disappearing: becomes },
        },
      ],
    });
  },
);

test.for([
  { type: "barrier", config: { axis: "x", disappearing: { on: "touch" } } },
  {
    type: "block",
    config: { style: "organic", disappearing: { on: "stand" } },
  },
  {
    type: "conveyor",
    config: { direction: "left", disappearing: { on: "stand" } },
  },
] as const)(
  "a $type's disappearing, naming how it disappears, becomes true",
  ({ type, config }) => {
    const room: RoomInFormat5 = {
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        i: { type, position: { x: 0, y: 0, z: 0 }, config: { ...config } },
      },
    };
    migrateDisappearingConfigInPlace(room);

    expect(room.items["i"]?.config).toEqual({ ...config, disappearing: true });
  },
);

test("an emitter's block recipe has its disappearing as a boolean", () => {
  const room: RoomInFormat5 = {
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      e: {
        type: "emitter",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 1_000,
          emits: {
            type: "block",
            config: { style: "organic", disappearing: { on: "stand" } },
          },
        },
      },
    },
  };
  migrateDisappearingConfigInPlace(room);

  expect(room.items["e"]?.config).toEqual({
    period: 1_000,
    emits: {
      type: "block",
      config: { style: "organic", disappearing: true },
    },
  });
});
