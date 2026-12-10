import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { allDoors } from "../helpers/doorPartner";
import { isDoorBesideFloor } from "../helpers/isDoorBesideFloor";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import { floorSquares } from "../helpers/roomPerimeter";

type DoorOffFloor<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
};

/**
 * a door without floor beside both of its blocks - it hangs off the room's
 * edge, so the player can't walk through all of it.
 */
export class DoorOffFloorVerifier<
  RoomId extends string,
> implements CampaignVerifier<DoorOffFloor<RoomId>, RoomId> {
  readonly verifierName = "Door off floor";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<DoorOffFloor<RoomId>, RoomId>> {
    // each room's floor squares, built once for all of its doors:
    const floorSquaresByRoom = new Map<RoomId, Set<string>>();
    for (const { roomId, doorId, door } of allDoors(campaign)) {
      const floors = floorSquaresByRoom.getOrInsertComputed(roomId, () =>
        floorSquares(campaign.rooms[roomId]),
      );
      if (isDoorBesideFloor(floors, door)) {
        continue;
      }
      yield {
        severity: "error",
        roomId,
        itemIds: [doorId],
        msg: `Door ‘${itemIdMd(doorId)}’ in ‘${valueMd(roomId)}’ is not beside floor along all of its width`,
        fixable: false,
        fixText: `Move door ‘${doorId}’ onto the edge of the floor in ‘${roomId}’`,
        issueData: { roomId, doorId },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
