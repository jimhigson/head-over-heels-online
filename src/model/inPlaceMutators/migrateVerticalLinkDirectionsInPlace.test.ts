import { expect, test } from "vitest";

import type { AnyRoomJson, SubRooms } from "../RoomJson";
import { migrateVerticalLinkDirectionsInPlace } from "./migrateVerticalLinkDirectionsInPlace";

test("an undivided room's above and below links are keyed up and down", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {},
    meta: {
      subRooms: {
        "*": { above: { room: "roomUp" }, below: { room: "roomDown" } },
      },
    },
  } as unknown as AnyRoomJson;
  migrateVerticalLinkDirectionsInPlace(room);

  expect(room.meta?.subRooms).toEqual<SubRooms<string>>({
    "*": { up: { room: "roomUp" }, down: { room: "roomDown" } },
  });
});

test("each sub-room of a divided room has its links keyed up and down", () => {
  const room = {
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
  } as unknown as AnyRoomJson;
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
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {},
    meta: { subRooms: { "*": { up: { room: "roomUp" } } } },
  } as unknown as AnyRoomJson;
  const roomBefore = structuredClone(room);
  migrateVerticalLinkDirectionsInPlace(room);

  expect(room).toEqual(roomBefore);
});
