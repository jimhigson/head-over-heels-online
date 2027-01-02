import { expect, test } from "vitest";

import { exitGameRoomId } from "../../ItemConfigMap";
import { addDoor, campaignOf, newRoom } from "../testUtils";
import type { VerifiableCampaign } from "../VerifiableCampaign";
import {
  allDoors,
  candidatePartners,
  type DoorRef,
  resolveDoorPartner,
} from "./doorPartner";

const doorRef = (
  campaign: VerifiableCampaign<string>,
  roomId: string,
  doorId: string,
): DoorRef<string> => {
  const [ref] = allDoors(campaign)
    .filter((d) => d.roomId === roomId && d.doorId === doorId)
    .toArray();
  return ref;
};

test("candidatePartners finds the one door coming back", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" });
  const backDoorId = addDoor(roomB, "right", {
    toRoom: "roomA",
  });

  const partners = candidatePartners(
    campaignOf({ roomA, roomB }),
    "roomA",
    "roomB",
    "left",
  );

  expect(partners.map((p) => p.doorId)).toEqual([backDoorId]);
});

test("candidatePartners counts several doors coming back", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomA, "left", { toRoom: "roomB" });
  addDoor(roomB, "right", { toRoom: "roomA" });
  addDoor(roomB, "right", { toRoom: "roomA" });

  const partners = candidatePartners(
    campaignOf({ roomA, roomB }),
    "roomA",
    "roomB",
    "left",
  );

  expect(partners).toHaveLength(2);
});

test("resolveDoorPartner: unambiguous single opposite-direction door back", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const aDoor = addDoor(roomA, "left", {
    toRoom: "roomB",
  });
  const backDoorId = addDoor(roomB, "right", {
    toRoom: "roomA",
  });
  const campaign = campaignOf({ roomA, roomB });

  const result = resolveDoorPartner(
    campaign,
    doorRef(campaign, "roomA", aDoor),
  );

  expect(result).toEqual({
    kind: "unambiguous",
    partner: expect.objectContaining({ doorId: backDoorId }),
  });
});

test("resolveDoorPartner: ambiguous when two doors come back and no toItemId", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  const aDoor = addDoor(roomA, "left", {
    toRoom: "roomB",
  });
  addDoor(roomB, "right", { toRoom: "roomA" });
  addDoor(roomB, "right", { toRoom: "roomA" });
  const campaign = campaignOf({ roomA, roomB });

  const result = resolveDoorPartner(
    campaign,
    doorRef(campaign, "roomA", aDoor),
  );

  expect(result).toEqual({ kind: "ambiguous", count: 2 });
});

test("resolveDoorPartner: toItemId picks the named partner", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomB, "right", { toRoom: "roomA" });
  const backDoorId = addDoor(roomB, "right", {
    toRoom: "roomA",
  });
  const aDoor = addDoor(roomA, "left", {
    toRoom: "roomB",
    toItemId: backDoorId,
  });
  const campaign = campaignOf({ roomA, roomB });

  const result = resolveDoorPartner(
    campaign,
    doorRef(campaign, "roomA", aDoor),
  );

  expect(result).toEqual({
    kind: "unambiguous",
    partner: expect.objectContaining({ doorId: backDoorId }),
  });
});

test("resolveDoorPartner: toItemId naming a non-existent door is 'none'", () => {
  const roomA = newRoom();
  const roomB = newRoom();
  addDoor(roomB, "right", { toRoom: "roomA" });
  const aDoor = addDoor(roomA, "left", {
    toRoom: "roomB",
    toItemId: "nope",
  });
  const campaign = campaignOf({ roomA, roomB });

  const result = resolveDoorPartner(
    campaign,
    doorRef(campaign, "roomA", aDoor),
  );

  expect(result).toEqual({ kind: "none" });
});

test("resolveDoorPartner: exit-game and missing-room links", () => {
  const roomA = newRoom();
  const exitDoor = addDoor(roomA, "left", { toRoom: exitGameRoomId });
  const ghostDoor = addDoor(roomA, "right", {
    toRoom: "ghost",
  });
  const campaign = campaignOf({ roomA });

  expect({
    exit: resolveDoorPartner(campaign, doorRef(campaign, "roomA", exitDoor))
      .kind,
    ghost: resolveDoorPartner(campaign, doorRef(campaign, "roomA", ghostDoor))
      .kind,
  }).toEqual({ exit: "exitGame", ghost: "missingRoom" });
});
