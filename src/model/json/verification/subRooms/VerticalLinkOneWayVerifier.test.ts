import { expect, test } from "vitest";

import { campaignOf, newRoom, runCheck, setWholeRoomCell } from "../testUtils";
import { VerticalLinkOneWayVerifier } from "./VerticalLinkOneWayVerifier";

const verticalLinkOneWayVerifier = new VerticalLinkOneWayVerifier();

test("flags a below link whose target doesn't link back up", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  setWholeRoomCell(roomA, { below: { room: "roomB" } });

  const [issue] = runCheck(
    verticalLinkOneWayVerifier,
    campaignOf({ roomA, roomB }),
  );

  expect({ severity: issue.severity, roomId: issue.roomId }).toEqual({
    severity: "error",
    roomId: "roomA",
  });
});

test("flags a link to a room not in the campaign", () => {
  const roomA = newRoom();
  setWholeRoomCell(roomA, { above: { room: "ghost" } });

  const [issue] = runCheck(verticalLinkOneWayVerifier, campaignOf({ roomA }));

  expect(issue.msg).toContain("isn't a room in this campaign");
});

test("accepts a pair of rooms that link to each other", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  setWholeRoomCell(roomA, { below: { room: "roomB" } });
  setWholeRoomCell(roomB, { above: { room: "roomA" } });

  expect(
    runCheck(verticalLinkOneWayVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
