import { expect, test } from "vitest";

import { addDoor, campaignOf, newRoom, runCheck } from "../testUtils";
import { DoorAmbiguousLinkVerifier } from "./DoorAmbiguousLinkVerifier";

const doorAmbiguousLinkVerifier = new DoorAmbiguousLinkVerifier();

test("flags a no-toItemId door with two matching doors back", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const doorId = addDoor(roomA, "left", {
    toRoom: "roomB",
  });
  addDoor(roomB, "right", { toRoom: "roomA" });
  addDoor(roomB, "right", { toRoom: "roomA" });

  const issues = runCheck(
    doorAmbiguousLinkVerifier,
    campaignOf({ roomA, roomB }),
  );

  expect(issues.map((issue) => issue.itemIds)).toEqual([[doorId]]);
});

test("accepts when a toItemId disambiguates", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomB, "right", { toRoom: "roomA" });
  const back = addDoor(roomB, "right", {
    toRoom: "roomA",
  });
  addDoor(roomA, "left", {
    toRoom: "roomB",
    toItemId: back,
  });

  expect(
    runCheck(doorAmbiguousLinkVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
