import { entries } from "../../../../utils/entries";
import { partnerDoor } from "../../../map/partnerDoor";
import { iterateRoomJsonItemsWithIds } from "../../../RoomJsonItemIterators";
import { type DoorRef, doorsBack } from "../../doorsBack";
import { exitGameRoomId } from "../../ItemConfigMap";
import type { JsonItem } from "../../JsonItem";
import type { VerifiableCampaign } from "../VerifiableCampaign";

/** every door in the campaign, as DoorRefs */
export function* allDoors<RoomId extends string>(
  campaign: VerifiableCampaign<RoomId>,
): Generator<DoorRef<RoomId>> {
  for (const [roomId, room] of entries(campaign.rooms)) {
    for (const [doorId, door] of iterateRoomJsonItemsWithIds(
      room.items,
      "door",
    )) {
      yield { roomId, doorId, door };
    }
  }
}

export type DoorPartnerResolution<RoomId extends string> =
  | { kind: "ambiguous"; count: number }
  | { kind: "exitGame" }
  | { kind: "missingRoom" }
  | { kind: "none" }
  | { kind: "unambiguous"; partner: DoorRef<RoomId> };

/**
 * the door a door connects to, honouring `toItemId` when set, otherwise the unique
 * opposite-direction door back. Distinguishes exit-game / missing-room / no-partner
 * / ambiguous (toItemId unset and >1 candidate) / unambiguous.
 */
export const resolveDoorPartner = <RoomId extends string>(
  campaign: VerifiableCampaign<RoomId>,
  ref: DoorRef<RoomId>,
): DoorPartnerResolution<RoomId> => {
  const {
    roomId,
    door,
    door: {
      config: { toRoom, toItemId, direction },
    },
  } = ref;
  if (toRoom === exitGameRoomId) {
    return { kind: "exitGame" };
  }
  if (!(toRoom in campaign.rooms)) {
    return { kind: "missingRoom" };
  }
  const maybePartner = partnerDoor(campaign.rooms, roomId, door);
  if (maybePartner !== undefined) {
    const { doorItemId, roomId: partnerRoomId } = maybePartner;
    return {
      kind: "unambiguous",
      partner: {
        roomId: partnerRoomId,
        doorId: doorItemId,
        door: campaign.rooms[partnerRoomId].items[doorItemId] as JsonItem<
          "door",
          RoomId,
          string
        >,
      },
    };
  }
  const { length: count } = doorsBack(
    campaign.rooms,
    roomId,
    toRoom,
    direction,
  );
  return toItemId === undefined && count > 1 ?
      { kind: "ambiguous", count }
    : { kind: "none" };
};

/**
 * the candidate partner doors in `ref`'s destination room that no *other* door
 * in `ref`'s own room already resolves to. When `ref` is a broken (dangling)
 * door and exactly one partner is left unclaimed, that partner must be the one
 * `ref` was meant to link to - even when several doors come back - because every
 * other door between the two rooms is already accounted for. This is what lets
 * an otherwise-ambiguous broken link be repaired to a single door.
 */
export const unclaimedPartners = <RoomId extends string>(
  campaign: VerifiableCampaign<RoomId>,
  ref: DoorRef<RoomId>,
): DoorRef<RoomId>[] => {
  const { roomId, doorId, door } = ref;
  const {
    config: { toRoom, direction },
  } = door;
  const candidates = doorsBack(campaign.rooms, roomId, toRoom, direction);

  const claimed = new Set<string>();
  for (const [siblingId, sibling] of iterateRoomJsonItemsWithIds(
    campaign.rooms[roomId].items,
    "door",
  )) {
    if (siblingId === doorId || sibling.config.toRoom !== toRoom) {
      continue;
    }
    const resolved = resolveDoorPartner(campaign, {
      roomId,
      doorId: siblingId,
      door: sibling,
    });
    if (resolved.kind === "unambiguous" && resolved.partner.roomId === toRoom) {
      claimed.add(resolved.partner.doorId);
    }
  }

  return candidates.filter((candidate) => !claimed.has(candidate.doorId));
};

/**
 * the door a broken (dangling) door was most likely meant to link to, or
 * `undefined` when it can't be inferred unambiguously. Two signals, strongest
 * first:
 *
 * 1. a candidate that links *back* to this door (`toItemId` names it) - a mutual
 *    link is a deliberate pairing, decisive even when several doors come back
 *    and other doors are also misconfigured (sequel_23's room_45 ↔ room_47).
 * 2. otherwise the single candidate no correctly-resolving sibling already
 *    claims (sequel_23's room_52 ↔ room_3).
 */
export const inferredPartner = <RoomId extends string>(
  campaign: VerifiableCampaign<RoomId>,
  ref: DoorRef<RoomId>,
): DoorRef<RoomId> | undefined => {
  const { doorId, door } = ref;
  const candidates = doorsBack(
    campaign.rooms,
    ref.roomId,
    door.config.toRoom,
    door.config.direction,
  );

  const backLinking = candidates.filter(
    (candidate) => candidate.door.config.toItemId === doorId,
  );
  if (backLinking.length === 1) {
    const [partner] = backLinking;
    return partner;
  }
  // two doors both naming this one back is contradictory, not a clean pairing
  if (backLinking.length > 1) {
    return undefined;
  }

  const unclaimed = unclaimedPartners(campaign, ref);
  if (unclaimed.length === 1) {
    const [partner] = unclaimed;
    return partner;
  }
  return undefined;
};
