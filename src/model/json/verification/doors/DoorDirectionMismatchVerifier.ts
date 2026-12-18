import { oppositeDirection } from "../../../../utils/vectors/vectors";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { exitGameRoomId } from "../../ItemConfigMap";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import {
  allDoors,
  candidatePartners,
  doorsBackTo,
} from "../helpers/doorPartner";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";

type DoorDirectionMismatch<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
  toRoom: RoomId;
};

/**
 * a door whose destination has a door back, but none facing the opposite
 * direction - so `findDestinationPortal` can't match it. Detection only: which
 * of the two doors is geometrically wrong can't be determined safely (flipping
 * either makes them match, but only one is correct for its wall), so this is
 * fixed by hand.
 */
export class DoorDirectionMismatchVerifier<
  RoomId extends string,
> implements CampaignVerifier<DoorDirectionMismatch<RoomId>, RoomId> {
  readonly verifierName = "Door direction mismatch";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<DoorDirectionMismatch<RoomId>, RoomId>
  > {
    for (const { roomId, doorId, door } of allDoors(campaign)) {
      const {
        config: { toRoom, direction },
      } = door;
      if (toRoom === exitGameRoomId || !(toRoom in campaign.rooms)) {
        continue;
      }
      // 0 back is A3's job; a correctly-facing partner means no mismatch
      if (
        doorsBackTo(campaign, roomId, toRoom).length === 0 ||
        candidatePartners(campaign, roomId, toRoom, direction).length > 0
      ) {
        continue;
      }
      yield {
        severity: "error",
        roomId,
        itemIds: [doorId],
        msg: `Door ‘${itemIdMd(doorId)}’ in ‘${valueMd(roomId)}’ links to ‘${valueMd(toRoom)}’, whose return door faces the wrong way (it should face ‘${valueMd(oppositeDirection(direction))}’)`,
        fixable: false,
        fixText: `Turn the door in ‘${toRoom}’ that leads back to ‘${roomId}’ to face ‘${oppositeDirection(direction)}’`,
        issueData: { roomId, doorId, toRoom },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
