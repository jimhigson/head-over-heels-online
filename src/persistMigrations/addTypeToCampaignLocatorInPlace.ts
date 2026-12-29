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
   * @see CampaignLocator.version
   */
  version: number;
};

/**
 * give a stored campaign locator its type, if it has none.
 *
 * Needed for data stored by v27 (released August 2026) and earlier.
 */
export const addTypeToCampaignLocatorInPlace = (
  campaignLocator: StoredCampaignLocator,
): void => {
  const { userId, campaignName } = campaignLocator;
  campaignLocator.type ??=
    userId === originalUserId && campaignName === originalCampaignName ?
      "bundled"
    : "db";
};
