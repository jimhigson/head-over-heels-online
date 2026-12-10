import { expect, test } from "vitest";

import { iterateRoomJsonItemIds } from "../../../RoomJsonItemIterators";
import { campaignOf, newRoom, runCheck } from "../testUtils";
import { RoomPerimeterCoverageVerifier } from "./RoomPerimeterCoverageVerifier";

const roomPerimeterCoverageVerifier = new RoomPerimeterCoverageVerifier();

test("flags a room with a hole in its perimeter", () => {
  const roomA = newRoom();
  // remove one perimeter wall, leaving an open edge
  const [wallId] = iterateRoomJsonItemIds(roomA.items, "wall");
  delete roomA.items[wallId];

  const [issue] = runCheck(
    roomPerimeterCoverageVerifier,
    campaignOf({ roomA }),
  );

  expect({ severity: issue.severity, roomId: issue.roomId }).toEqual({
    severity: "warning",
    roomId: "roomA",
  });
});

test("accepts a room with a complete perimeter", () => {
  const roomA = newRoom();

  expect(
    runCheck(roomPerimeterCoverageVerifier, campaignOf({ roomA })),
  ).toEqual([]);
});
