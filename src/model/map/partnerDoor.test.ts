import { expect, test } from "vitest";

import { exitGameRoomId } from "../json/ItemConfigMap";
import type { JsonItem } from "../json/JsonItem";
import { addDoor, campaignOf, newRoom } from "../json/verification/testUtils";
import { partnerDoor, type PartnerDoor } from "./partnerDoor";

test("the only door back is the partner", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const doorId = addDoor(roomA, "left", { toRoom: "roomB" });
  const doorBackId = addDoor(roomB, "right", { toRoom: "roomA" });
  const { rooms } = campaignOf({ roomA, roomB });

  expect(
    partnerDoor(
      rooms,
      "roomA",
      roomA.items[doorId] as JsonItem<"door", string, string>,
    ),
  ).toEqual<PartnerDoor<string>>({
    doorItemId: doorBackId,
    roomId: "roomB",
    subRoom: "*",
  });
});

test("of several doors back, the one named by toItemId is the partner", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomB, "right", { toRoom: "roomA" });
  const namedDoorId = addDoor(roomB, "right", { toRoom: "roomA" });
  const doorId = addDoor(roomA, "left", {
    toRoom: "roomB",
    toItemId: namedDoorId,
  });
  const { rooms } = campaignOf({ roomA, roomB });

  expect(
    partnerDoor(
      rooms,
      "roomA",
      roomA.items[doorId] as JsonItem<"door", string, string>,
    )?.doorItemId,
  ).toBe(namedDoorId);
});

test("there is no partner when several doors come back and none is named", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const doorId = addDoor(roomA, "left", { toRoom: "roomB" });
  addDoor(roomB, "right", { toRoom: "roomA" });
  addDoor(roomB, "right", { toRoom: "roomA" });
  const { rooms } = campaignOf({ roomA, roomB });

  expect(
    partnerDoor(
      rooms,
      "roomA",
      roomA.items[doorId] as JsonItem<"door", string, string>,
    ),
  ).toBeUndefined();
});

test("a door out of the game has no partner", () => {
  const roomA = newRoom();
  const doorId = addDoor(roomA, "left", { toRoom: exitGameRoomId });
  const { rooms } = campaignOf({ roomA });

  expect(
    partnerDoor(
      rooms,
      "roomA",
      roomA.items[doorId] as JsonItem<"door", string, string>,
    ),
  ).toBeUndefined();
});
