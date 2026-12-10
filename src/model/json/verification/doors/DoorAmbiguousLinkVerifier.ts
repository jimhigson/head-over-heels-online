import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { exitGameRoomId } from "../../ItemConfigMap";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { allDoors, candidatePartners } from "../helpers/doorPartner";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";

type DoorAmbiguousLink<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
  toRoom: RoomId;
  count: number;
};

/**
 * a door with no `toItemId` whose destination has more than one matching door
 * back - the engine's `findDestinationPortal` picks one arbitrarily
 */
export class DoorAmbiguousLinkVerifier<
  RoomId extends string,
> implements CampaignVerifier<DoorAmbiguousLink<RoomId>, RoomId> {
  readonly verifierName = "Ambiguous door link";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<DoorAmbiguousLink<RoomId>, RoomId>> {
    for (const { roomId, doorId, door } of allDoors(campaign)) {
      const {
        config: { toRoom, toItemId, direction },
      } = door;
      if (
        toItemId !== undefined ||
        toRoom === exitGameRoomId ||
        !(toRoom in campaign.rooms)
      ) {
        continue;
      }
      const count = candidatePartners(
        campaign,
        roomId,
        toRoom,
        direction,
      ).length;
      if (count <= 1) {
        continue;
      }
      yield {
        severity: "error",
        roomId,
        itemIds: [doorId],
        msg: `Door ‘${itemIdMd(doorId)}’ in ‘${valueMd(roomId)}’ has ${count} matching doors back from ‘${valueMd(toRoom)}’ and no toItemId — the game picks one arbitrarily`,
        fixable: false,
        fixText: `Give door ‘${doorId}’ a toItemId naming its partner in ‘${toRoom}’`,
        issueData: { roomId, doorId, toRoom, count },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
