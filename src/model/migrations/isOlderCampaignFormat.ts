import { campaignFormatVersion } from "../modelTypes";

/**
 * whether a campaign's format is older than this build's
 */
export const isOlderCampaignFormat = (
  /**
   * the campaign's format, or null if it was saved before formats were recorded
   */
  formatVersion: null | number,
): boolean => formatVersion === null || formatVersion < campaignFormatVersion;
