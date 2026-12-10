import { expect, test } from "vitest";

import { campaignOf, newRoom, runCheck, setWholeRoomCell } from "../testUtils";
import { VerticalLinkBadSubRoomVerifier } from "./VerticalLinkBadSubRoomVerifier";

const verticalLinkBadSubRoomVerifier = new VerticalLinkBadSubRoomVerifier();

test("flags a link naming a sub-room that the target doesn't have", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  setWholeRoomCell(roomA, {
    below: { room: "roomB", subRoom: "ghost" },
  });

  const [issue] = runCheck(
    verticalLinkBadSubRoomVerifier,
    campaignOf({ roomA, roomB }),
  );

  expect({ severity: issue.severity, roomId: issue.roomId }).toEqual({
    severity: "error",
    roomId: "roomA",
  });
});

test("accepts a link naming a real sub-room of the target", () => {
  const roomA = newRoom();
  const roomB = newRoom({
    gridPositions: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  });
  setWholeRoomCell(roomA, {
    below: { room: "roomB", subRoom: "0" },
  });

  expect(
    runCheck(verticalLinkBadSubRoomVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
