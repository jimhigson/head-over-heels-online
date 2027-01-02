import { entries } from "../../../../utils/entries";
import { iterateRoomJsonItemsWithIds } from "../../../RoomJsonItemIterators";
import {
  areDoorsTooClose,
  minStackedDoorSeparationBlocks,
} from "../../doorStacking";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import type { VerifiableCampaign } from "../VerifiableCampaign";

type DoorsTooClose<RoomId extends string> = {
  roomId: RoomId;
  doorIds: [string, string];
};

/**
 * two doors in the same part of a wall, without enough height between them
 */
export class DoorsTooCloseVerifier<
  RoomId extends string,
> implements CampaignVerifier<DoorsTooClose<RoomId>, RoomId> {
  readonly verifierName = "Doors too close together";
  *check(
    campaign: VerifiableCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<DoorsTooClose<RoomId>, RoomId>> {
    for (const [roomId, room] of entries(campaign.rooms)) {
      const doors = iterateRoomJsonItemsWithIds(room.items, "door").toArray();
      for (const [i, [doorId, door]] of doors.entries()) {
        for (const [otherDoorId, otherDoor] of doors.slice(i + 1)) {
          if (!areDoorsTooClose(door, otherDoor)) {
            continue;
          }
          const doorIds: [string, string] = [doorId, otherDoorId];
          yield {
            severity: "error",
            roomId,
            itemIds: doorIds,
            msg: `Doors ‘${itemIdMd(doorId)}’ and ‘${itemIdMd(otherDoorId)}’ in ‘${valueMd(roomId)}’ share some wall, but are less than ${minStackedDoorSeparationBlocks} blocks apart in height`,
            fixable: false,
            fixText: `Move ‘${doorId}’ or ‘${otherDoorId}’ in ‘${roomId}’ so they are at least ${minStackedDoorSeparationBlocks} blocks apart in height`,
            issueData: { roomId, doorIds },
            verifier: this,
          };
        }
      }
    }
  }
  fix(): VerifiableCampaign<RoomId> {
    return notAutoFixable();
  }
}
