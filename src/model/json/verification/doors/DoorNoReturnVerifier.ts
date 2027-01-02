import { produce } from "immer";

import { addReturnDoorInPlace } from "../../../inPlaceMutators/addReturnDoorInPlace";
import { doorsBack } from "../../doorsBack";
import { exitGameRoomId } from "../../ItemConfigMap";
import type {
  CampaignVerificationIssue,
  CampaignVerifier,
} from "../CampaignVerification";
import { allDoors } from "../helpers/doorPartner";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import type { VerifiableCampaign } from "../VerifiableCampaign";

type DoorNoReturn<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
  toRoom: RoomId;
};

/**
 * A3: a door leading to a real room that has no door leading back. Fixed by
 * adding a door back, on the facing wall
 */
export class DoorNoReturnVerifier<
  RoomId extends string,
> implements CampaignVerifier<DoorNoReturn<RoomId>, RoomId> {
  readonly verifierName = "Door with no return";
  *check(
    campaign: VerifiableCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<DoorNoReturn<RoomId>, RoomId>> {
    for (const { roomId, doorId, door } of allDoors(campaign)) {
      const {
        config: { toRoom },
      } = door;
      if (toRoom === exitGameRoomId || !(toRoom in campaign.rooms)) {
        continue;
      }
      if (doorsBack(campaign.rooms, roomId, toRoom).length > 0) {
        continue;
      }
      yield {
        severity: "error",
        roomId,
        itemIds: [doorId],
        msg: `Door ‘${itemIdMd(doorId)}’ in ‘${valueMd(roomId)}’ leads to ‘${valueMd(toRoom)}’, which has no door back to ‘${valueMd(roomId)}’`,
        fixable: true,
        fixText: `Add a door in ‘${toRoom}’ back to ‘${roomId}’`,
        issueData: { roomId, doorId, toRoom },
        verifier: this,
      };
    }
  }
  fix(
    campaign: VerifiableCampaign<RoomId>,
    { roomId, doorId, toRoom }: DoorNoReturn<RoomId>,
  ): VerifiableCampaign<RoomId> {
    return produce(campaign, (draft: VerifiableCampaign<RoomId>) => {
      const draftDoor = draft.rooms[roomId].items[doorId];
      if (draftDoor.type !== "door") {
        throw new Error(
          `cannot auto-fix: ‘${doorId}’ in ‘${roomId}’ is not a door`,
        );
      }
      addReturnDoorInPlace({
        rooms: draft.rooms,
        fromRoomId: roomId,
        fromRoomJson: draft.rooms[roomId],
        toRoomId: toRoom,
        toRoomJson: draft.rooms[toRoom],
        outgoingDoorEntry: [doorId, draftDoor],
      });
    });
  }
}
