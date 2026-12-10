import { expect, test } from "vitest";

import type { AnyRoomJson } from "../RoomJson";
import { migrateModifiesToControlsInPlace } from "./migrateModifiesToControlsInPlace";

test("a switch's modifies becomes controls, its entries' targets becoming itemIds", () => {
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
          modifies: [
            { expectType: "lift", targets: ["l"], trueState: { top: 4 } },
            { expectType: "charles", activates: true },
          ],
        },
      },
    },
  } as unknown as AnyRoomJson;
  migrateModifiesToControlsInPlace(room);

  expect(room.items["s"]?.config).toEqual({
    initiallyOn: false,
    controls: [
      { expectType: "lift", itemIds: ["l"], trueState: { top: 4 } },
      { expectType: "charles", activates: true },
    ],
  });
});

test("a room already using controls is left as it is", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      t: {
        type: "timer",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 1_000,
          initiallyOn: true,
          controls: [{ expectType: "lamp", itemIds: ["lamp1"] }],
        },
      },
      j: {
        type: "joystick",
        position: { x: 0, y: 0, z: 0 },
        config: { controls: ["c"] },
      },
    },
  } as unknown as AnyRoomJson;
  const roomBefore = structuredClone(room);
  migrateModifiesToControlsInPlace(room);

  expect<AnyRoomJson>(room).toEqual<AnyRoomJson>(roomBefore);
});
