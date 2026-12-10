import { expect, test } from "vitest";

import { campaignOf, newRoom, runCheck, setSubRoomCell } from "../testUtils";
import { VerticalLinkCollisionVerifier } from "./VerticalLinkCollisionVerifier";

const verticalLinkCollisionVerifier = new VerticalLinkCollisionVerifier();

const dividedRoom = (): ReturnType<typeof newRoom> =>
  newRoom({
    gridPositions: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  });

test("flags two sub-rooms that link above to the same place", () => {
  const roomA = dividedRoom();
  setSubRoomCell(roomA, "0", {
    above: { room: "roomC" },
  });
  setSubRoomCell(roomA, "1", {
    above: { room: "roomC" },
  });

  const [issue] = runCheck(
    verticalLinkCollisionVerifier,
    campaignOf({ roomA }),
  );

  expect({ severity: issue.severity, roomId: issue.roomId }).toEqual({
    severity: "error",
    roomId: "roomA",
  });
});

test("accepts sub-rooms with distinct vertical targets", () => {
  const roomA = dividedRoom();
  setSubRoomCell(roomA, "0", {
    above: { room: "roomB" },
  });
  setSubRoomCell(roomA, "1", {
    above: { room: "roomC" },
  });

  expect(
    runCheck(verticalLinkCollisionVerifier, campaignOf({ roomA })),
  ).toEqual([]);
});
