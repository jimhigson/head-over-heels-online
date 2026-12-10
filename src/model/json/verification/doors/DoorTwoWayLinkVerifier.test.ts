import { expect, test } from "vitest";

import { addDoor, campaignOf, newRoom, runCheck } from "../testUtils";
import { DoorTwoWayLinkVerifier } from "./DoorTwoWayLinkVerifier";

const doorTwoWayLinkVerifier = new DoorTwoWayLinkVerifier();

test("flags a crossed two-way link", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const p1 = addDoor(roomB, "right", { toRoom: "roomA" }, { x: 0, y: 1, z: 0 });
  const d2 = addDoor(roomA, "left", { toRoom: "roomB" }, { x: 8, y: 5, z: 0 });
  const d1 = addDoor(
    roomA,
    "left",
    { toRoom: "roomB", toItemId: p1 },
    { x: 8, y: 1, z: 0 },
  );
  // p1 names d2 instead of d1 - the pair is crossed
  const partner = roomB.items[p1];
  if (partner.type === "door") {
    partner.config.toItemId = d2;
  }

  const issues = runCheck(doorTwoWayLinkVerifier, campaignOf({ roomA, roomB }));

  expect(issues.map((issue) => issue.itemIds)).toEqual([[d1]]);
});

test("accepts a properly mutual two-way link", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" });
  addDoor(roomB, "right", { toRoom: "roomA" });

  expect(
    runCheck(doorTwoWayLinkVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
