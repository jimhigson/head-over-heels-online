import type { FixedLengthArray } from "type-fest";

import { campaignFormatVersion } from "../modelTypes";
import { migrateToFormat1 } from "./1/1";
import { migrateToFormat2 } from "./2/2";
import { migrateToFormat3 } from "./3/3";
import { migrateToFormat4 } from "./4/4";
import { migrateToFormat5 } from "./5/5";
import { migrateToFormat6 } from "./6/6";
import { migrateToFormat7 } from "./7/7";
import { migrateToFormat8 } from "./8/8";
import { migrateToFormat9 } from "./9/9";
import type { CampaignToMigrate } from "./CampaignToMigrate";

/**
 * the migration to each format from the one before it: the step at index n
 * migrates to format n + 1
 */
const formatSteps = [
  migrateToFormat1,
  migrateToFormat2,
  migrateToFormat3,
  migrateToFormat4,
  migrateToFormat5,
  migrateToFormat6,
  migrateToFormat7,
  migrateToFormat8,
  migrateToFormat9,
] satisfies FixedLengthArray<
  (campaign: CampaignToMigrate) => void,
  typeof campaignFormatVersion
>;

/**
 * migrate a campaign, and every room in it, from the format it was saved in to
 * the current one
 */
export const migrateCampaignInPlace = (
  campaign: CampaignToMigrate,
  /**
   * an earlier format to stop at, for a release's campaigns
   */
  toFormatVersion: number = campaignFormatVersion,
): void => {
  // a campaign saved before formats were recorded takes every step:
  for (const migrateToNextFormat of formatSteps.slice(
    campaign.formatVersion ?? 0,
    toFormatVersion,
  )) {
    migrateToNextFormat(campaign);
  }
  campaign.formatVersion = toFormatVersion;
};
