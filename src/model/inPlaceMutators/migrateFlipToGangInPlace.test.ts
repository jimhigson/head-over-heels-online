import { expect, test } from "vitest";

import type { AnyRoomJson } from "../RoomJson";
import { migrateFlipToGangInPlace } from "./migrateFlipToGangInPlace";

test.for([
  { controllerIsOn: true, targetIsOn: true, gang: true },
  { controllerIsOn: false, targetIsOn: false, gang: true },
  { controllerIsOn: true, targetIsOn: false, gang: false },
  { controllerIsOn: false, targetIsOn: true, gang: false },
] as const)(
  "a switch starting on: $controllerIsOn, flipping one starting on: $targetIsOn, gangs it $gang",
  ({ controllerIsOn, targetIsOn, gang }) => {
    const room = {
      id: "room",
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        s1: {
          type: "switch",
          position: { x: 0, y: 0, z: 0 },
          config: {
            initiallyOn: controllerIsOn,
            controls: [{ expectType: "switch", itemIds: ["s2"], flip: true }],
          },
        },
        s2: {
          type: "switch",
          position: { x: 1, y: 0, z: 0 },
          config: { initiallyOn: targetIsOn, controls: [] },
        },
      },
    } as unknown as AnyRoomJson;
    migrateFlipToGangInPlace(room);

    expect(room.items["s1"]?.config).toEqual({
      initiallyOn: controllerIsOn,
      controls: [{ expectType: "switch", itemIds: ["s2"], gang }],
    });
  },
);

test("flipping every switch, some in step and some not, becomes an entry for each", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s1: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [{ expectType: "switch", flip: true }],
        },
      },
      s2: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: { initiallyOn: false, controls: [] },
      },
      s3: {
        type: "switch",
        position: { x: 2, y: 0, z: 0 },
        config: { initiallyOn: true, controls: [] },
      },
    },
  } as unknown as AnyRoomJson;
  migrateFlipToGangInPlace(room);

  expect(room.items["s1"]?.config).toEqual({
    initiallyOn: false,
    controls: [
      { expectType: "switch", itemIds: ["s2"], gang: true },
      { expectType: "switch", itemIds: ["s3"], gang: false },
    ],
  });
});

test("flipping every switch, all in step, keeps targeting every switch", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s1: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: true,
          controls: [{ expectType: "switch", flip: true }],
        },
      },
      s2: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: { initiallyOn: true, controls: [] },
      },
    },
  } as unknown as AnyRoomJson;
  migrateFlipToGangInPlace(room);

  expect(room.items["s1"]?.config).toEqual({
    initiallyOn: true,
    controls: [{ expectType: "switch", gang: true }],
  });
});

test("a button, which starts unpressed, gangs out of step a switch starting on", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      b: {
        type: "button",
        position: { x: 0, y: 0, z: 0 },
        config: {
          controls: [{ expectType: "switch", itemIds: ["s"], flip: true }],
        },
      },
      s: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: { initiallyOn: true, controls: [] },
      },
    },
  } as unknown as AnyRoomJson;
  migrateFlipToGangInPlace(room);

  expect(room.items["b"]?.config).toEqual({
    controls: [{ expectType: "switch", itemIds: ["s"], gang: false }],
  });
});

test("a room already using gang is left as it is", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s1: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [{ expectType: "switch", itemIds: ["s2"], gang: false }],
        },
      },
      s2: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: { initiallyOn: false, controls: [] },
      },
    },
  } as unknown as AnyRoomJson;
  const roomBefore = structuredClone(room);
  migrateFlipToGangInPlace(room);

  expect<AnyRoomJson>(room).toEqual<AnyRoomJson>(roomBefore);
});
