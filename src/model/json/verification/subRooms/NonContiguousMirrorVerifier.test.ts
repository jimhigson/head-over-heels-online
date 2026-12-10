import { expect, test } from "vitest";

import { campaignOf, newRoom, runCheck, setWholeRoomCell } from "../testUtils";
import { NonContiguousMirrorVerifier } from "./NonContiguousMirrorVerifier";

const nonContiguousMirrorVerifier = new NonContiguousMirrorVerifier();

test("flags a relationship pointing at a room not in the campaign", () => {
  const roomA = newRoom();
  setWholeRoomCell(roomA, {
    nonContiguousRelationship: {
      with: { room: "ghost" },
      gridOffset: { x: 1, y: 0, z: 0 },
    },
  });

  const [issue] = runCheck(nonContiguousMirrorVerifier, campaignOf({ roomA }));

  expect({ severity: issue.severity, roomId: issue.roomId }).toEqual({
    severity: "warning",
    roomId: "roomA",
  });
});

test("flags a relationship the partner doesn't mirror back", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  setWholeRoomCell(roomA, {
    nonContiguousRelationship: {
      with: { room: "roomB" },
      gridOffset: { x: 1, y: 0, z: 0 },
    },
  });

  const [issue] = runCheck(
    nonContiguousMirrorVerifier,
    campaignOf({ roomA, roomB }),
  );

  expect(issue.msg).toContain("isn't mirrored back");
});

test("accepts a pair of rooms with mirrored relationships", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  setWholeRoomCell(roomA, {
    nonContiguousRelationship: {
      with: { room: "roomB" },
      gridOffset: { x: 1, y: 0, z: 0 },
    },
  });
  setWholeRoomCell(roomB, {
    nonContiguousRelationship: {
      with: { room: "roomA" },
      gridOffset: { x: -1, y: 0, z: 0 },
    },
  });

  expect(
    runCheck(nonContiguousMirrorVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
