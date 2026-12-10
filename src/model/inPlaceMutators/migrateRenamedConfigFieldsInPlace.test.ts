import { expect, test } from "vitest";

import type { AnyRoomJson } from "../RoomJson";
import { migrateRenamedConfigFieldsInPlace } from "./migrateRenamedConfigFieldsInPlace";

test.for([
  // false is the default, so is left out:
  { activated: "on", disabled: undefined },
  { activated: "off", disabled: true },
  { activated: "after-player-near", disabled: "until-player-near" },
  { activated: "while-player-near", disabled: true },
] as const)(
  "a monster activated $activated becomes disabled $disabled",
  ({ activated, disabled }) => {
    const room = {
      id: "room",
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        m: {
          type: "monster",
          position: { x: 0, y: 0, z: 0 },
          config: {
            which: "cyberman",
            activated,
            movement: "towards-on-shortest-axis-xy4",
            startDirection: "left",
          },
        },
      },
    } as unknown as AnyRoomJson;
    migrateRenamedConfigFieldsInPlace(room);

    expect(room.items["m"]?.config).toEqual({
      disabled,
      movement: "towards-on-shortest-axis-xy4",
      direction: "left",
    });
  },
);

test("a moving platform activated on-stand becomes disabled until-stand", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      p: {
        type: "movingPlatform",
        position: { x: 0, y: 0, z: 0 },
        config: {
          movement: "clockwise",
          activated: "on-stand",
          startDirection: "left",
        },
      },
    },
  } as unknown as AnyRoomJson;
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["p"]?.config).toEqual({
    movement: "clockwise",
    disabled: "until-stand",
    direction: "left",
  });
});

test("lamps and charles bots have their activated boolean inverted to disabled", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      lamp: {
        type: "lamp",
        position: { x: 0, y: 0, z: 0 },
        config: { direction: "left", activated: false },
      },
      charles: {
        type: "charles",
        position: { x: 1, y: 0, z: 0 },
        config: { activated: true },
      },
    },
  } as unknown as AnyRoomJson;
  migrateRenamedConfigFieldsInPlace(room);

  expect([room.items["lamp"]?.config, room.items["charles"]?.config]).toEqual([
    { direction: "left", disabled: true },
    {},
  ]);
});

test("a controller's shorthands are named after the state they set, and its states' activation becomes disabled", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [
            { expectType: "monster", itemIds: ["m"], activates: true },
            { expectType: "lamp", activates: false },
            { expectType: "button", disables: true },
            { expectType: "monster", switchedDirection: "left" },
            {
              expectType: "movingPlatform",
              trueState: { activated: true, everActivated: true },
              falseState: { activated: false },
            },
          ],
        },
      },
    },
  } as unknown as AnyRoomJson;
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["s"]?.config).toEqual({
    initiallyOn: false,
    controls: [
      { expectType: "monster", itemIds: ["m"], disabled: false },
      { expectType: "lamp", disabled: true },
      { expectType: "button", disabled: true },
      { expectType: "monster", facing: "left" },
      {
        expectType: "movingPlatform",
        trueState: { disabled: false, everEnabled: true },
        falseState: { disabled: true },
      },
    ],
  });
});

test("an emitter's recipes, cyclic and probabilistic, have their activation migrated", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      cyclic: {
        type: "emitter",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 1_000,
          emits: {
            type: "cyclic",
            cycle: [
              { type: "charles", config: { activated: false } },
              { type: "pickup", config: { gives: "bag" } },
            ],
          },
        },
      },
      probabilistic: {
        type: "emitter",
        position: { x: 1, y: 0, z: 0 },
        config: {
          period: 1_000,
          emits: {
            type: "probabilistic",
            choices: [
              {
                emits: {
                  type: "monster",
                  config: {
                    which: "dalek",
                    activated: "on",
                    movement: "patrol-randomly-diagonal",
                  },
                },
              },
            ],
          },
        },
      },
    },
  } as unknown as AnyRoomJson;
  migrateRenamedConfigFieldsInPlace(room);

  expect([
    room.items["cyclic"]?.config,
    room.items["probabilistic"]?.config,
  ]).toEqual([
    {
      period: 1_000,
      emits: {
        type: "cyclic",
        cycle: [
          { type: "charles", config: { disabled: true } },
          { type: "pickup", config: { gives: "bag" } },
        ],
      },
    },
    {
      period: 1_000,
      emits: {
        type: "probabilistic",
        choices: [
          {
            emits: {
              type: "dalek",
              config: {
                movement: "patrol-randomly-diagonal",
              },
            },
          },
        ],
      },
    },
  ]);
});

test("a room already using disabled is left as it is", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      m: {
        type: "dalek",
        position: { x: 0, y: 0, z: 0 },
        config: {
          disabled: true,
          movement: "patrol-randomly-diagonal",
        },
      },
      t: {
        type: "timer",
        position: { x: 1, y: 0, z: 0 },
        config: {
          period: 1_000,
          initiallyOn: true,
          controls: [{ expectType: "dalek", itemIds: ["m"], disabled: false }],
        },
      },
    },
  } as unknown as AnyRoomJson;
  const roomBefore = structuredClone(room);
  migrateRenamedConfigFieldsInPlace(room);

  expect<AnyRoomJson>(room).toEqual<AnyRoomJson>(roomBefore);
});

test.for([
  {
    type: "monster",
    config: { which: "skiHead", movement: "free" },
    migrated: { type: "skiHead", config: { movement: "free" } },
  },
  {
    type: "movingPlatform",
    config: { movement: "clockwise" },
    migrated: { type: "movingPlatform", config: { movement: "clockwise" } },
  },
  {
    type: "sceneryPlayer",
    config: { which: "head" },
    migrated: { type: "sceneryPlayer", config: { which: "head" } },
  },
  {
    type: "lift",
    config: { top: 2, bottom: 0 },
    migrated: { type: "lift", config: { top: 2, bottom: 0 } },
  },
] as const)(
  "a $type's startDirection becomes direction",
  ({ type, config, migrated }) => {
    const room = {
      id: "room",
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        i: {
          type,
          position: { x: 0, y: 0, z: 0 },
          config: { ...config, startDirection: "down" },
        },
      },
    } as unknown as AnyRoomJson;
    migrateRenamedConfigFieldsInPlace(room);

    expect(room.items["i"]).toEqual({
      type: migrated.type,
      position: { x: 0, y: 0, z: 0 },
      config: { ...migrated.config, direction: "down" },
    });
  },
);

test("a lift with no direction is given up, which leaving it out meant", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      l: {
        type: "lift",
        position: { x: 0, y: 0, z: 0 },
        config: { top: 2, bottom: 0 },
      },
    },
  } as unknown as AnyRoomJson;
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["l"]?.config).toEqual({
    top: 2,
    bottom: 0,
    direction: "up",
  });
});

test("a door's toDoor becomes toItemId", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      d: {
        type: "door",
        position: { x: 0, y: 0, z: 0 },
        config: { direction: "away", toRoom: "other", toDoor: "otherDoor" },
      },
    },
  } as unknown as AnyRoomJson;
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["d"]?.config).toEqual({
    direction: "away",
    toRoom: "other",
    toItemId: "otherDoor",
  });
});

test("an emitter's monster recipe has its startDirection named direction", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      e: {
        type: "emitter",
        position: { x: 0, y: 0, z: 0 },
        config: {
          emits: {
            type: "monster",
            config: {
              which: "turtle",
              movement: "clockwise",
              startDirection: "left",
            },
          },
          period: 1_000,
          maximum: null,
        },
      },
    },
  } as unknown as AnyRoomJson;
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["e"]?.config).toEqual({
    emits: {
      type: "turtle",
      config: { movement: "clockwise", direction: "left" },
    },
    period: 1_000,
    maximum: null,
  });
});

test("a monster has its kind as its type", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      m: {
        type: "monster",
        position: { x: 0, y: 0, z: 0 },
        config: { which: "dalek", movement: "patrol-randomly-diagonal" },
      },
    },
  } as unknown as AnyRoomJson;
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["m"]).toEqual({
    type: "dalek",
    position: { x: 0, y: 0, z: 0 },
    config: { movement: "patrol-randomly-diagonal" },
  });
});
