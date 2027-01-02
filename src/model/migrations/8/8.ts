import type { CampaignToMigrate } from "../CampaignToMigrate";

/**
 * migrate a campaign from format 7 to format 8, which adds `flip` to what a
 * `controls` entry can do to switches
 */
export const migrateToFormat8 = (_campaign: CampaignToMigrate): void => {
  // every room in format 7 is already valid in format 8. The format has a number
  // of its own so that builds that don't know `flip` never load it
};
