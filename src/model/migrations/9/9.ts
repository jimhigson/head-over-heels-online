import { valuesIter } from "../../../utils/entries";
import type { CampaignToMigrate } from "../CampaignToMigrate";
import type { ItemToMigrate, RoomToMigrate } from "../RoomToMigrate";

/**
 * a scroll with markdown of its own in format 8: as one string, or as an array
 * with a string for each paragraph
 */
type ScrollInFormat8 = ItemToMigrate & {
  type: "pickup";
  config: { gives: "scroll"; source: "inline"; markdown: string | string[] };
};

type ItemInFormat8 = ItemToMigrate | ScrollInFormat8;

/**
 * what a room's json and a save's items in play both have
 */
type ItemTypeAndConfig = Pick<ItemToMigrate, "config" | "type">;

const isScrollInFormat8 = (item: ItemTypeAndConfig): item is ScrollInFormat8 =>
  item.type === "pickup" &&
  item.config.gives === "scroll" &&
  item.config.source === "inline";

/**
 * if the item is a scroll, give its markdown as one string. Idempotent
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateScrollInPlace = (item: ItemTypeAndConfig): void => {
  if (isScrollInFormat8(item) && Array.isArray(item.config.markdown)) {
    item.config.markdown = item.config.markdown.join("\n\n");
  }
};

/**
 * give the markdown of every scroll in a room as one string. Idempotent
 *
 * A known limitation is that scrolls in an emitter's `emits`, or in the
 * `controls` of a switch, button or timer, are not migrated. This is safe, as
 * no campaign has a scroll there.
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateScrollsInPlace = (
  room: RoomToMigrate<ItemInFormat8>,
): void => {
  for (const item of valuesIter(room.items)) {
    migrateScrollInPlace(item);
  }
};

/**
 * migrate a campaign from format 8 to format 9
 */
export const migrateToFormat9 = (
  campaign: CampaignToMigrate<ItemInFormat8>,
): void => {
  for (const room of valuesIter(campaign.rooms)) {
    migrateScrollsInPlace(room);
  }
};
