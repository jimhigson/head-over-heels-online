import { entries } from "../../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../../modelTypes";
import type { RoomJson } from "../../../../RoomJson";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../../CampaignVerification";
import { itemIdMd, valueMd } from "../../helpers/messageMarkdown";
import { itemTypesDescription } from "./itemTypesDescription";
import { overlappingSolidJsonItemPairs } from "./overlappingSolidJsonItemPairs";

type SolidItemsOverlap<RoomId extends string> = {
  roomId: RoomId;
  itemIds: [string, string];
};

/**
 * each room's overlapping pairs, kept for as long as that version of the room
 * is - an unchanged room is the same object from one verification to the
 * next, so is only loaded and checked again once it changes
 */
const overlappingPairsOfRoom = new WeakMap<
  RoomJson<string, string>,
  [string, string][]
>();

/**
 * two items in a room that are solid to each other, and overlap
 */
export class SolidItemsOverlapVerifier<
  RoomId extends string,
> implements CampaignVerifier<SolidItemsOverlap<RoomId>, RoomId> {
  readonly verifierName = "Solid items overlap";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<SolidItemsOverlap<RoomId>, RoomId>> {
    for (const [roomId, room] of entries(campaign.rooms)) {
      const pairs = overlappingPairsOfRoom.getOrInsertComputed(room, () =>
        overlappingSolidJsonItemPairs(roomId, room),
      );
      for (const itemIds of pairs) {
        const [itemId, otherItemId] = itemIds;
        yield {
          severity: "error",
          roomId,
          itemIds,
          msg: `${itemTypesDescription(room, itemIds)} in ‘${valueMd(roomId)}’: ‘${itemIdMd(itemId)}’ and ‘${itemIdMd(otherItemId)}’ overlap`,
          fixable: false,
          fixText: `Move ‘${itemId}’ or ‘${otherItemId}’ in ‘${roomId}’ so they don’t overlap`,
          issueData: { roomId, itemIds },
          verifier: this,
        };
      }
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
