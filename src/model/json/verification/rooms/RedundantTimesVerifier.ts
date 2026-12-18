import { produce } from "immer";

import { entries } from "../../../../utils/entries";
import type { Xyz } from "../../../../utils/vectors/vectors";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { iterateRoomJsonItemsWithIds } from "../../../RoomJsonItemIterators";
import { completeTimesXyz, optimiseTimesXyz } from "../../../times";
import type { JsonItemUnion } from "../../JsonItem";
import type {
  CampaignVerificationIssue,
  CampaignVerifier,
} from "../CampaignVerification";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";

type RedundantTimes<RoomId extends string> = {
  roomId: RoomId;
  itemId: string;
};

/** a campaign room's items carry plain-`string` ids */
type CampaignJsonItem<RoomId extends string> = JsonItemUnion<RoomId, string>;

/** the literal `times` stored on an item's config, if any (not the implied wall length) */
const storedTimes = <RoomId extends string>(
  item: CampaignJsonItem<RoomId>,
): Partial<Xyz> | undefined => (item.config as { times?: Partial<Xyz> }).times;

/**
 * whether the stored `times` is entirely 1s, so it could be dropped
 */
const isRedundantTimes = <RoomId extends string>(
  item: CampaignJsonItem<RoomId>,
): boolean => {
  const times = storedTimes(item);
  return (
    times !== undefined &&
    optimiseTimesXyz(completeTimesXyz(times)) === undefined
  );
};

/**
 * an item carrying a `times` of all 1s, which is the default - it bloats the
 * JSON with no effect.
 */
export class RedundantTimesVerifier<
  RoomId extends string,
> implements CampaignVerifier<RedundantTimes<RoomId>, RoomId> {
  readonly verifierName = "Redundant item times";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<RedundantTimes<RoomId>, RoomId>> {
    for (const [roomId, room] of entries(campaign.rooms)) {
      for (const [itemId, item] of iterateRoomJsonItemsWithIds(room.items)) {
        if (!isRedundantTimes(item)) {
          continue;
        }
        yield {
          severity: "warning",
          roomId,
          itemIds: [itemId],
          msg: `Item ‘${itemIdMd(itemId)}’ in ‘${valueMd(roomId)}’ has a times of all 1s, which has no effect`,
          fixable: true,
          fixText: `Remove the redundant times from item ‘${itemId}’ in ‘${roomId}’`,
          issueData: { roomId, itemId },
          verifier: this,
        };
      }
    }
  }
  fix(
    campaign: OptionallyNamedCampaign<RoomId>,
    { roomId, itemId }: RedundantTimes<RoomId>,
  ): OptionallyNamedCampaign<RoomId> {
    const item = campaign.rooms[roomId].items[itemId];
    if (!isRedundantTimes(item)) {
      throw new Error(
        `cannot auto-fix times on item ‘${itemId}’ in ‘${roomId}’: it isn't redundant`,
      );
    }
    return produce(campaign, (draft: OptionallyNamedCampaign<RoomId>) => {
      const draftItem = draft.rooms[roomId].items[itemId];
      delete (draftItem.config as { times?: Partial<Xyz> }).times;
    });
  }
}
