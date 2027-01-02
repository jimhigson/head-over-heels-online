import { originalCampaignName, originalUserId } from "../gameInfo";
import type { CampaignLocator } from "./modelTypes";

/**
 * where a campaign comes from: shipped with the game, encoded into its own
 * locator (for playtesting from the editor), or the db
 */
export type CampaignSource = "dataUrl" | "db" | "original";

export const campaignSource = ({
  userId,
  campaignName,
}: CampaignLocator): CampaignSource =>
  userId === originalUserId && campaignName === originalCampaignName ?
    "original"
  : campaignName.startsWith("data:") ? "dataUrl"
  : "db";
