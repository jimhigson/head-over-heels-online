import { expect, test } from "vitest";

import { addDoor, campaignOf, newRoom, runCheck } from "../testUtils";
import { DoorsTooCloseVerifier } from "./DoorsTooCloseVerifier";

test.for([
  { name: "4 apart in z", y: 3, z: 4, isIssue: true },
  { name: "5 apart in z", y: 3, z: 5, isIssue: false },
  { name: "4 apart in z, half overlapping", y: 4, z: 4, isIssue: true },
  { name: "side by side", y: 5, z: 0, isIssue: false },
])("doors $name: has an issue = $isIssue", ({ y, z, isIssue }) => {
  const roomA = newRoom();
  const roomB = newRoom();
  const lowerDoorId = addDoor(roomA, "right", { toRoom: "roomB" });
  const upperDoorId = addDoor(
    roomA,
    "right",
    { toRoom: "roomB" },
    { x: 0, y, z },
  );

  expect(
    runCheck(new DoorsTooCloseVerifier(), campaignOf({ roomA, roomB })).map(
      ({ itemIds }) => itemIds,
    ),
  ).toEqual(isIssue ? [[lowerDoorId, upperDoorId]] : []);
});
