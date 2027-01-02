import { expect, test } from "vitest";

import { addDoor, campaignOf, newRoom, runCheck } from "../testUtils";
import { RedundantDoorToItemIdVerifier } from "./RedundantDoorToItemIdVerifier";

const redundantDoorToItemIdVerifier = new RedundantDoorToItemIdVerifier();

test("flags a toItemId the link would resolve to anyway", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const back = addDoor(roomB, "right", {
    toRoom: "roomA",
  });
  const doorId = addDoor(roomA, "left", {
    toRoom: "roomB",
    toItemId: back,
  });

  const [issue] = runCheck(
    redundantDoorToItemIdVerifier,
    campaignOf({ roomA, roomB }),
  );

  expect({ itemIds: issue.itemIds, fixable: issue.fixable }).toEqual({
    itemIds: [doorId],
    fixable: true,
  });
});

test("the fix removes the redundant toItemId, clearing the issue", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const back = addDoor(roomB, "right", {
    toRoom: "roomA",
  });
  addDoor(roomA, "left", {
    toRoom: "roomB",
    toItemId: back,
  });
  const campaign = campaignOf({ roomA, roomB });

  const [issue] = runCheck(redundantDoorToItemIdVerifier, campaign);
  const fixed = issue.verifier.fix(campaign, issue.issueData);

  expect(runCheck(redundantDoorToItemIdVerifier, fixed)).toEqual([]);
});

test("accepts a toItemId that is needed (two doors back)", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomB, "right", { toRoom: "roomA" });
  const back2 = addDoor(roomB, "right", {
    toRoom: "roomA",
  });
  addDoor(roomA, "left", {
    toRoom: "roomB",
    toItemId: back2,
  });

  expect(
    runCheck(redundantDoorToItemIdVerifier, campaignOf({ roomA, roomB })),
  ).toEqual([]);
});
