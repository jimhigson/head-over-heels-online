import { produce } from "immer";

import { entries } from "../../../../utils/entries";
import { iterateRoomJsonItemsWithIds } from "../../../RoomJsonItemIterators";
import type { VerifiableCampaign } from "../VerifiableCampaign";

export type InlineScroll<RoomId extends string> = {
  roomId: RoomId;
  itemId: string;
  markdown: string;
};

/**
 * every scroll in the campaign whose markdown is written into the campaign
 * itself, rather than being a page of the manual
 */
export function* inlineScrolls<RoomId extends string>(
  campaign: VerifiableCampaign<RoomId>,
): Generator<InlineScroll<RoomId>> {
  for (const [roomId, room] of entries(campaign.rooms)) {
    for (const [itemId, pickup] of iterateRoomJsonItemsWithIds(
      room.items,
      "pickup",
    )) {
      if (
        pickup.config.gives === "scroll" &&
        pickup.config.source === "inline"
      ) {
        yield { roomId, itemId, markdown: pickup.config.markdown };
      }
    }
  }
}

/**
 * the campaign with one inline scroll's markdown changed. Throws if the item is
 * not an inline scroll, or nothing changed
 */
export const withInlineScrollMarkdownMapped = <RoomId extends string>(
  campaign: VerifiableCampaign<RoomId>,
  roomId: RoomId,
  itemId: string,
  mapMarkdown: (markdown: string) => string,
): VerifiableCampaign<RoomId> => {
  const mappedCampaign = produce(
    campaign,
    (draft: VerifiableCampaign<RoomId>) => {
      const item = draft.rooms[roomId].items[itemId];
      if (
        item.type !== "pickup" ||
        item.config.gives !== "scroll" ||
        item.config.source !== "inline"
      ) {
        throw new Error(
          `item ‘${itemId}’ in ‘${roomId}’ is not a scroll with inline markdown`,
        );
      }
      item.config.markdown = mapMarkdown(item.config.markdown);
    },
  );
  if (mappedCampaign === campaign) {
    throw new Error(
      `the markdown of scroll ‘${itemId}’ in ‘${roomId}’ has nothing to change`,
    );
  }
  return mappedCampaign;
};
