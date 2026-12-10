import { expect, test } from "vitest";

import {
  campaignOf,
  newRoom,
  runCheck,
  setSubRoomCell,
  setWholeRoomCell,
} from "../testUtils";
import { VerticalLinkAmbiguousSubRoomVerifier } from "./VerticalLinkAmbiguousSubRoomVerifier";

const verticalLinkAmbiguousSubRoomVerifier =
  new VerticalLinkAmbiguousSubRoomVerifier();

test("flags a link naming no sub-room of a room with two sub-rooms linking back", () => {
  const roomAbove = newRoom();
  const roomBelow = newRoom({
    gridPositions: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  });
  setWholeRoomCell(roomAbove, {
    below: { room: "roomBelow" },
  });
  setSubRoomCell(roomBelow, "0", {
    above: { room: "roomAbove" },
  });
  setSubRoomCell(roomBelow, "1", {
    above: { room: "roomAbove" },
  });

  const issues = runCheck(
    verticalLinkAmbiguousSubRoomVerifier,
    campaignOf({ roomAbove, roomBelow }),
  );

  expect(issues.map(({ severity, roomId }) => ({ severity, roomId }))).toEqual([
    { severity: "error", roomId: "roomAbove" },
  ]);
});

test("accepts links naming the sub-room they lead to", () => {
  const roomAbove = newRoom({
    gridPositions: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  });
  const roomBelow = newRoom({
    gridPositions: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  });
  for (const cellId of ["0", "1"]) {
    setSubRoomCell(roomAbove, cellId, {
      below: { room: "roomBelow", subRoom: cellId },
    });
    setSubRoomCell(roomBelow, cellId, {
      above: { room: "roomAbove", subRoom: cellId },
    });
  }

  expect(
    runCheck(
      verticalLinkAmbiguousSubRoomVerifier,
      campaignOf({ roomAbove, roomBelow }),
    ),
  ).toEqual([]);
});

test("accepts a link naming no sub-room of a room with one sub-room linking back", () => {
  const roomAbove = newRoom();
  const roomBelow = newRoom();
  setWholeRoomCell(roomAbove, {
    below: { room: "roomBelow" },
  });
  setWholeRoomCell(roomBelow, {
    above: { room: "roomAbove" },
  });

  expect(
    runCheck(
      verticalLinkAmbiguousSubRoomVerifier,
      campaignOf({ roomAbove, roomBelow }),
    ),
  ).toEqual([]);
});
