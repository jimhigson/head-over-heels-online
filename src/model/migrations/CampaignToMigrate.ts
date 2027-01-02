import type { ItemToMigrate, RoomToMigrate } from "./RoomToMigrate";

/**
 * a campaign as a migration takes it: in the format it records, or in any
 * older shape if it was saved before formats were recorded
 */
export type CampaignToMigrate<
  /**
   * what the rooms' items can be - a migration can add the old shapes of the
   * items it changes
   */
  Item extends ItemToMigrate = ItemToMigrate,
> = {
  formatVersion: null | number;
  rooms: Record<string, RoomToMigrate<Item>>;
};
