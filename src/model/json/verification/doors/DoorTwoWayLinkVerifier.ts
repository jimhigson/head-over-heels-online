import type { DoorRef } from "../../doorsBack";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { allDoors, resolveDoorPartner } from "../helpers/doorPartner";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import type { VerifiableCampaign } from "../VerifiableCampaign";

type DoorTwoWayLink<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
  partnerRoomId: RoomId;
  partnerDoorId: string;
};

/**
 * when `ref` resolves unambiguously to a partner that itself resolves
 * unambiguously, but back to a *different* door, returns that partner (the pair
 * is crossed). Otherwise undefined.
 */
const crossedPartner = <RoomId extends string>(
  campaign: VerifiableCampaign<RoomId>,
  ref: DoorRef<RoomId>,
): DoorRef<RoomId> | undefined => {
  const forward = resolveDoorPartner(campaign, ref);
  if (forward.kind !== "unambiguous") {
    return undefined;
  }
  const backward = resolveDoorPartner(campaign, forward.partner);
  if (backward.kind !== "unambiguous") {
    return undefined;
  }
  const mutual =
    backward.partner.roomId === ref.roomId &&
    backward.partner.doorId === ref.doorId;
  return mutual ? undefined : forward.partner;
};

const key = (ref: { roomId: string; doorId: string }): string =>
  `${ref.roomId}/${ref.doorId}`;

/**
 * A3b: two-way doors that each resolve unambiguously to a partner, but not to
 * each other. Detection only - which `toItemId`s to rewrite is ambiguous (and can
 * cycle), so it's fixed by hand.
 */
export class DoorTwoWayLinkVerifier<
  RoomId extends string,
> implements CampaignVerifier<DoorTwoWayLink<RoomId>, RoomId> {
  readonly verifierName = "Two-way doors not linked to each other";
  *check(
    campaign: VerifiableCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<DoorTwoWayLink<RoomId>, RoomId>> {
    for (const ref of allDoors(campaign)) {
      const partner = crossedPartner(campaign, ref);
      if (partner === undefined) {
        continue;
      }
      // emit once per pair, from the lexicographically-smaller end
      if (key(ref) > key(partner)) {
        continue;
      }
      yield {
        severity: "error",
        roomId: ref.roomId,
        itemIds: [ref.doorId],
        msg: `Doors ‘${itemIdMd(ref.doorId)}’ in ‘${valueMd(ref.roomId)}’ and ‘${itemIdMd(partner.doorId)}’ in ‘${valueMd(partner.roomId)}’ link to partners, but not to each other`,
        fixable: false,
        fixText: `Make doors ‘${ref.doorId}’ and ‘${partner.doorId}’ name each other (or remove the crossed toItemId)`,
        issueData: {
          roomId: ref.roomId,
          doorId: ref.doorId,
          partnerRoomId: partner.roomId,
          partnerDoorId: partner.doorId,
        },
        verifier: this,
      };
    }
  }
  fix(): VerifiableCampaign<RoomId> {
    return notAutoFixable();
  }
}
