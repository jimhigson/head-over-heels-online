import { expect, test } from "vitest";

import type { AnyRoomJson } from "../RoomJson";
import { migrateMonsterControlsInPlace } from "./migrateMonsterControlsInPlace";

test("an entry listing monsters of two kinds becomes one entry per kind", () => {
  const room = {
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
  } as unknown as AnyRoomJson;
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
  const room = {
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
  } as unknown as AnyRoomJson;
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
  const room = {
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
  } as unknown as AnyRoomJson;
  migrateMonsterControlsInPlace(room);

  expect(room.items["sw"]?.config).toEqual({
    initiallyOn: true,
    type: "in-room",
    controls: [{ disabled: false, expectType: "dalek" }],
  });
});

test("a room whose controls expect kinds of monster is left as it is", () => {
  const room = {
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
  } as unknown as AnyRoomJson;
  const roomBefore = structuredClone(room);
  migrateMonsterControlsInPlace(room);

  expect<AnyRoomJson>(room).toEqual<AnyRoomJson>(roomBefore);
});
