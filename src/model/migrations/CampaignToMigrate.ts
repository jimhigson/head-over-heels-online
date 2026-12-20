import type { RoomToMigrate } from "./RoomToMigrate";

/**
 * a campaign as a migration takes it: in the format it records, or in any
 * older shape if it was saved before formats were recorded
 */
export type CampaignToMigrate = {
  formatVersion: null | number;
  rooms: Record<string, RoomToMigrate>;
};
