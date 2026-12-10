import { expect, test } from "vitest";

import type { SubRooms } from "../../RoomJson";
import {
  type LegacyAboveBelowLinksRoom,
  migrateMonsterControlsInPlace,
  migrateRenamedConfigFieldsInPlace,
  migrateTeleporterLiberationInPlace,
  migrateVerticalLinkDirectionsInPlace,
  type RoomInFormat3,
} from "./4";

test.for([
  // false is the default, so is left out:
  { activated: "on", disabled: undefined },
  { activated: "off", disabled: true },
  { activated: "after-player-near", disabled: "until-player-near" },
  { activated: "while-player-near", disabled: true },
] as const)(
  "a monster activated $activated becomes disabled $disabled",
  ({ activated, disabled }) => {
    const room: RoomInFormat3 = {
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
    };
    migrateRenamedConfigFieldsInPlace(room);

    expect(room.items["m"]?.config).toEqual({
      disabled,
      movement: "towards-on-shortest-axis-xy4",
      direction: "left",
    });
  },
);

test("a moving platform activated on-stand becomes disabled until-stand", () => {
  const room: RoomInFormat3 = {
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
  };
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["p"]?.config).toEqual({
    movement: "clockwise",
    disabled: "until-stand",
    direction: "left",
  });
});

test("lamps and charles bots have their activated boolean inverted to disabled", () => {
  const room: RoomInFormat3 = {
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
  };
  migrateRenamedConfigFieldsInPlace(room);

  expect([room.items["lamp"]?.config, room.items["charles"]?.config]).toEqual([
    { direction: "left", disabled: true },
    {},
  ]);
});

test("a controller's shorthands are named after the state they set, and its states' activation becomes disabled", () => {
  const room: RoomInFormat3 = {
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
  };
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
  const room: RoomInFormat3 = {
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
  };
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
  const room: RoomInFormat3 = {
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
  };
  const roomBefore = structuredClone(room);
  migrateRenamedConfigFieldsInPlace(room);

  expect<RoomInFormat3>(room).toEqual<RoomInFormat3>(roomBefore);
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
    const room: RoomInFormat3 = {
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
    };
    migrateRenamedConfigFieldsInPlace(room);

    expect(room.items["i"]).toEqual({
      type: migrated.type,
      position: { x: 0, y: 0, z: 0 },
      config: { ...migrated.config, direction: "down" },
    });
  },
);

test("a lift with no direction is given up, which leaving it out meant", () => {
  const room: RoomInFormat3 = {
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
  };
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["l"]?.config).toEqual({
    top: 2,
    bottom: 0,
    direction: "up",
  });
});

test("a door's toDoor becomes toItemId", () => {
  const room: RoomInFormat3 = {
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
  };
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["d"]?.config).toEqual({
    direction: "away",
    toRoom: "other",
    toItemId: "otherDoor",
  });
});

test("an emitter's monster recipe has its startDirection named direction", () => {
  const room: RoomInFormat3 = {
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
  };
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
  const room: RoomInFormat3 = {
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
  };
  migrateRenamedConfigFieldsInPlace(room);

  expect(room.items["m"]).toEqual({
    type: "dalek",
    position: { x: 0, y: 0, z: 0 },
    config: { movement: "patrol-randomly-diagonal" },
  });
});

test("an entry listing monsters of two kinds becomes one entry per kind", () => {
  const room: RoomInFormat3 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      d1: {
        type: "dalek",
        position: { x: 0, y: 0, z: 0 },
        config: { movement: "patrol-randomly-diagonal" },
      },
      c: {
        type: "cyberman",
        position: { x: 1, y: 0, z: 0 },
        config: { movement: "towards-on-shortest-axis-xy4", direction: "left" },
      },
      d2: {
        type: "dalek",
        position: { x: 2, y: 0, z: 0 },
        config: { movement: "patrol-randomly-diagonal" },
      },
      s: {
        type: "switch",
        position: { x: 3, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [
            {
              expectType: "monster",
              itemIds: ["d1", "c", "d2"],
              disabled: true,
            },
          ],
        },
      },
    },
  };
  migrateMonsterControlsInPlace(room);

  expect(room.items["s"]?.config).toEqual({
    initiallyOn: false,
    controls: [
      { expectType: "dalek", itemIds: ["d1", "d2"], disabled: true },
      { expectType: "cyberman", itemIds: ["c"], disabled: true },
    ],
  });
});

test("an entry controlling every monster becomes one entry per kind in the room", () => {
  const room: RoomInFormat3 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      t: {
        type: "turtle",
        position: { x: 0, y: 0, z: 0 },
        config: { movement: "clockwise", direction: "left" },
      },
      h: {
        type: "homingBot",
        position: { x: 1, y: 0, z: 0 },
        config: { movement: "towards-tripped-on-axis-xy4" },
      },
      b: {
        type: "block",
        position: { x: 2, y: 0, z: 0 },
        config: { style: "organic" },
      },
      timer: {
        type: "timer",
        position: { x: 3, y: 0, z: 0 },
        config: {
          period: 1_000,
          initiallyOn: true,
          controls: [{ expectType: "monster", disabled: false }],
        },
      },
    },
  };
  migrateMonsterControlsInPlace(room);

  expect(room.items["timer"]?.config).toEqual({
    period: 1_000,
    initiallyOn: true,
    controls: [
      { expectType: "turtle", disabled: false },
      { expectType: "homingBot", disabled: false },
    ],
  });
});

test("an entry controlling every monster covers the monsters an emitter makes", () => {
  const room: RoomInFormat3 = {
    id: "room",
    planet: "blacktooth",
    color: { hue: "cyan", shade: "basic" },
    items: {
      em: {
        type: "emitter",
        position: { x: 0, y: 0, z: 3 },
        config: {
          emits: {
            type: "dalek",
            config: { movement: "patrol-randomly-diagonal" },
          },
          period: 3_000,
          maximum: 6,
        },
      },
      sw: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: {
          initiallyOn: true,
          type: "in-room",
          controls: [{ disabled: false, expectType: "monster" }],
        },
      },
    },
  };
  migrateMonsterControlsInPlace(room);

  expect(room.items["sw"]?.config).toEqual({
    initiallyOn: true,
    type: "in-room",
    controls: [{ disabled: false, expectType: "dalek" }],
  });
});

test("a room whose controls expect kinds of monster is left as it is", () => {
  const room: RoomInFormat3 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      m: {
        type: "monkey",
        position: { x: 0, y: 0, z: 0 },
        config: { movement: "patrol-randomly-xy4", direction: "left" },
      },
      bu: {
        type: "button",
        position: { x: 1, y: 0, z: 0 },
        config: {
          controls: [
            { expectType: "monkey", itemIds: ["m"], disabled: true },
            { expectType: "lamp", disabled: false },
          ],
        },
      },
      settings: {
        type: "switch",
        position: { x: 2, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          type: "in-store",
          path: "displaySettings.crtFilter",
        },
      },
    },
  };
  const roomBefore = structuredClone(room);
  migrateMonsterControlsInPlace(room);

  expect<RoomInFormat3>(room).toEqual<RoomInFormat3>(roomBefore);
});

test("an undivided room's above and below links are keyed up and down", () => {
  const room: LegacyAboveBelowLinksRoom = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {},
    meta: {
      subRooms: {
        "*": { above: { room: "roomUp" }, below: { room: "roomDown" } },
      },
    },
  };
  migrateVerticalLinkDirectionsInPlace(room);

  expect(room.meta?.subRooms).toEqual<SubRooms<string>>({
    "*": { up: { room: "roomUp" }, down: { room: "roomDown" } },
  });
});

test("each sub-room of a divided room has its links keyed up and down", () => {
  const room: LegacyAboveBelowLinksRoom = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {},
    meta: {
      subRooms: {
        left: {
          gridPosition: { x: 0, y: 0 },
          physicalPosition: { from: { x: 0, y: 0 }, to: { x: 4, y: 8 } },
          above: { room: "roomUp", subRoom: "right" },
        },
        right: {
          gridPosition: { x: 1, y: 0 },
          physicalPosition: { from: { x: 4, y: 0 }, to: { x: 8, y: 8 } },
          below: { room: "roomDown" },
        },
      },
    },
  };
  migrateVerticalLinkDirectionsInPlace(room);

  expect(room.meta?.subRooms).toEqual<SubRooms<string>>({
    left: {
      gridPosition: { x: 0, y: 0 },
      physicalPosition: { from: { x: 0, y: 0 }, to: { x: 4, y: 8 } },
      up: { room: "roomUp", subRoom: "right" },
    },
    right: {
      gridPosition: { x: 1, y: 0 },
      physicalPosition: { from: { x: 4, y: 0 }, to: { x: 8, y: 8 } },
      down: { room: "roomDown" },
    },
  });
});

test("a room already keyed up and down is left as it is", () => {
  const room: LegacyAboveBelowLinksRoom = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {},
    meta: { subRooms: { "*": { up: { room: "roomUp" } } } },
  };
  const roomBefore = structuredClone(room);
  migrateVerticalLinkDirectionsInPlace(room);

  expect(room).toEqual(roomBefore);
});

test("a teleporter naming the planet it needs liberated is disabled until it is liberated", () => {
  const room: RoomInFormat3 = {
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      t: {
        type: "teleporter",
        position: { x: 0, y: 0, z: 0 },
        config: { toRoom: "elsewhere", activatedIfPlanetLiberated: "egyptus" },
      },
    },
  };
  migrateTeleporterLiberationInPlace(room);

  expect(room.items["t"]?.config).toEqual({
    toRoom: "elsewhere",
    disabledUntilPlanetLiberated: "egyptus",
  });
});
