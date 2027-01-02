import { expect, test } from "vitest";

import { addDoor, campaignOf, newRoom, runCheck } from "../testUtils";
import { DoorToSameRoomVerifier } from "./DoorToSameRoomVerifier";

const doorToSameRoomVerifier = new DoorToSameRoomVerifier();

test("flags a door pointing at its own room", () => {
  const roomA = newRoom();
  const doorId = addDoor(roomA, "left", {
    toRoom: "roomA",
  });

  const issues = runCheck(doorToSameRoomVerifier, campaignOf({ roomA }));

  expect(issues.map((issue) => issue.itemIds)).toEqual([[doorId]]);
});

test("accepts a door pointing at another room", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" });

  expect(
    runCheck(doorToSameRoomVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
