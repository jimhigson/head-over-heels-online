import { expect, test } from "vitest";

import { addDoor, campaignOf, newRoom, runCheck } from "../testUtils";
import { DoorDirectionMismatchVerifier } from "./DoorDirectionMismatchVerifier";

const doorDirectionMismatchVerifier = new DoorDirectionMismatchVerifier();

test("flags a return door facing the wrong way", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" });
  // the return door should face "right", not "left"
  addDoor(roomB, "left", { toRoom: "roomA" });

  const issues = runCheck(
    doorDirectionMismatchVerifier,
    campaignOf({ roomA, roomB }),
  );

  expect(issues.length).toBeGreaterThan(0);
});

test("accepts a correctly-facing return door", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" });
  addDoor(roomB, "right", { toRoom: "roomA" });

  expect(
    runCheck(doorDirectionMismatchVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
