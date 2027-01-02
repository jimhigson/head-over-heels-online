import { originalCampaignName, originalUserId } from "../gameInfo";
import type { CampaignLocator } from "../model/modelTypes";

/**
 * a campaign locator as it is in storage
 */
export type StoredCampaignLocator = {
  /**
   * missing if stored by v27 or earlier
   *
   * @see CampaignLocator.type
   */
  type?: CampaignLocator["type"];
  /**
   * @see CampaignLocator.userId
   */
  userId: string;
  /**
   * undefined in the editor, for a campaign that hasn't been named yet
   *
   * @see CampaignLocator.campaignName
   */
  campaignName?: string;
  /**
   * v27 and earlier also stored one for a bundled campaign
   *
   * @see DbCampaignLocator.version
   */
  version?: number;
};

/**
 * give a stored campaign locator its type, if it has none. A bundled campaign's
 * also loses its version.
 *
 * Needed for data stored by v27 (released August 2026) and earlier.
 */
export const addTypeToCampaignLocatorInPlace = (
  campaignLocator: StoredCampaignLocator,
): void => {
  if (campaignLocator.type !== undefined) {
    return;
  }
  const { userId, campaignName } = campaignLocator;
  if (userId === originalUserId && campaignName === originalCampaignName) {
    campaignLocator.type = "bundled";
    delete campaignLocator.version;
  } else {
    campaignLocator.type = "db";
  }
};
