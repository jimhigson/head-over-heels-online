import { expect, test } from "vitest";

import { addDoor, campaignOf, newRoom, runCheck } from "../testUtils";
import { DoorAboveRoomHeightVerifier } from "./DoorAboveRoomHeightVerifier";

const doorAboveRoomHeightVerifier = new DoorAboveRoomHeightVerifier();

test("flags a door at or above the default room height", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const doorId = addDoor(
    roomA,
    "left",
    { toRoom: "roomB" },
    { x: 0, y: 3, z: 10 },
  );

  const [issue] = runCheck(
    doorAboveRoomHeightVerifier,
    campaignOf({ roomA, roomB }),
  );

  expect({ severity: issue.severity, itemIds: issue.itemIds }).toEqual({
    severity: "error",
    itemIds: [doorId],
  });
});

test("the fix raises the room height so the door fits, clearing the issue", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" }, { x: 0, y: 3, z: 10 });
  const campaign = campaignOf({ roomA, roomB });

  const [issue] = runCheck(doorAboveRoomHeightVerifier, campaign);
  expect(issue.fixable).toBe(true);

  const fixed = issue.verifier.fix(campaign, issue.issueData);
  expect(fixed.rooms.roomA.height).toBe(11);
  expect(runCheck(doorAboveRoomHeightVerifier, fixed)).toEqual([]);
});

test("accepts a door below the room height", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" });

  expect(
    runCheck(doorAboveRoomHeightVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
