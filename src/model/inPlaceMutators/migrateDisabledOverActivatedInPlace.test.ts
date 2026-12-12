import { expect, test } from "vitest";

import type { AnyRoomJson } from "../RoomJson";
import { migrateDisabledOverActivatedInPlace } from "./migrateDisabledOverActivatedInPlace";

test.for([
  // false is the default, so is left out:
  { activated: "on", disabled: undefined },
  { activated: "off", disabled: true },
  { activated: "after-player-near", disabled: "until-player-near" },
  {
    activated: { type: "after-player-near", wakeIfNearRadius: 5 },
    disabled: { type: "until-player-near", wakeIfNearRadius: 5 },
  },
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
    migrateDisabledOverActivatedInPlace(room);

    expect(room.items["m"]?.config).toEqual({
      which: "cyberman",
      disabled,
      movement: "towards-on-shortest-axis-xy4",
      startDirection: "left",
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
  migrateDisabledOverActivatedInPlace(room);

  expect(room.items["p"]?.config).toEqual({
    movement: "clockwise",
    disabled: "until-stand",
    startDirection: "left",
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
  migrateDisabledOverActivatedInPlace(room);

  expect([room.items["lamp"]?.config, room.items["charles"]?.config]).toEqual([
    { direction: "left", disabled: true },
    {},
  ]);
});

test("a teleporter's planet condition is named disabledUntilPlanetLiberated", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      t: {
        type: "teleporter",
        position: { x: 0, y: 0, z: 0 },
        config: { toRoom: "elsewhere", activatedIfPlanetLiberated: "egyptus" },
      },
    },
  } as unknown as AnyRoomJson;
  migrateDisabledOverActivatedInPlace(room);

  expect(room.items["t"]?.config).toEqual({
    toRoom: "elsewhere",
    disabledUntilPlanetLiberated: "egyptus",
  });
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
  migrateDisabledOverActivatedInPlace(room);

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
  migrateDisabledOverActivatedInPlace(room);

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
              type: "monster",
              config: {
                which: "dalek",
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
        type: "monster",
        position: { x: 0, y: 0, z: 0 },
        config: {
          which: "dalek",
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
          controls: [
            { expectType: "monster", itemIds: ["m"], disabled: false },
          ],
        },
      },
    },
  } as unknown as AnyRoomJson;
  const roomBefore = structuredClone(room);
  migrateDisabledOverActivatedInPlace(room);

  expect<AnyRoomJson>(room).toEqual<AnyRoomJson>(roomBefore);
});
