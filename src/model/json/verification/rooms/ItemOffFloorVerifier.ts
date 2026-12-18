import { entries } from "../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { iterateRoomJsonItemsWithIds } from "../../../RoomJsonItemIterators";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { isItemOverFloor, needsFloorUnder } from "../helpers/isItemOverFloor";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import { floorSquares } from "../helpers/roomPerimeter";

type ItemOffFloor<RoomId extends string> = {
  roomId: RoomId;
  itemId: string;
};

/**
 * an item in the room with no floor under any of it - it is out in space, off
 * the room's edge.
 */
export class ItemOffFloorVerifier<
  RoomId extends string,
> implements CampaignVerifier<ItemOffFloor<RoomId>, RoomId> {
  readonly verifierName = "Item off floor";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<ItemOffFloor<RoomId>, RoomId>> {
    for (const [roomId, room] of entries(campaign.rooms)) {
      const floors = floorSquares(room);
      for (const [itemId, item] of iterateRoomJsonItemsWithIds(room.items)) {
        if (!needsFloorUnder(room, item) || isItemOverFloor(floors, item)) {
          continue;
        }
        yield {
          severity: "error",
          roomId,
          itemIds: [itemId],
          msg: `‘${itemIdMd(itemId)}’ in ‘${valueMd(roomId)}’ is not over the floor`,
          fixable: false,
          fixText: `Move ‘${itemId}’ over the floor in ‘${roomId}’`,
          issueData: { roomId, itemId },
          verifier: this,
        };
      }
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
