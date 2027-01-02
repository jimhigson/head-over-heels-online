import { expect, test } from "vitest";

import { exitGameRoomId } from "../../ItemConfigMap";
import { addDoor, campaignOf, newRoom, runCheck } from "../testUtils";
import { MissingExitVerifier } from "./MissingExitVerifier";

const missingExitVerifier = new MissingExitVerifier();

test("flags a campaign with no door to the end of the game", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" });
  addDoor(roomB, "right", { toRoom: "roomA" });

  expect(
    runCheck(missingExitVerifier, campaignOf({ roomA, roomB })).map(
      ({ severity }) => severity,
    ),
  ).toEqual(["error"]);
});

test("accepts a campaign with a door to the end of the game", () => {
  const roomA = newRoom();
  addDoor(roomA, "left", { toRoom: exitGameRoomId });

  expect(runCheck(missingExitVerifier, campaignOf({ roomA }))).toEqual([]);
});
