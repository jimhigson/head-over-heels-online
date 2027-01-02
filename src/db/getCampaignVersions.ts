import type { Tables } from "../_generated/db";
import type { DbCampaignLocator } from "../model/modelTypes";
import type { CampaignDbClient } from "./CampaignDbClient";

/**
 * what the db knows about one version of a campaign, less the campaign itself
 */
export type CampaignVersionDao = Pick<
  Tables<"campaigns">,
  "created_at" | "format_version" | "published" | "version"
>;

/**
 * every version of a campaign that has been saved, newest first
 */
export const getCampaignVersions = async (
  /**
   * client for the rpc call
   */
  db: CampaignDbClient,
  { campaignName, userId }: Pick<DbCampaignLocator, "campaignName" | "userId">,
): Promise<CampaignVersionDao[]> => {
  const res = await db.rpc("get_campaign_versions", {
    p_campaign_name: campaignName,
    p_user_id: userId,
  });

  if (res.error) {
    throw new Error("could not get the versions of a campaign", {
      cause: res.error,
    });
  }

  // the db gives them as json, which is all its generated type says:
  return res.data as CampaignVersionDao[];
};
