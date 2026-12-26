import type { CampaignDbClient } from "../../../db/CampaignDbClient";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import {
  type CampaignDirectory,
  getAllUsersLatestCampaigns,
} from "../../../db/getAllUsersLatestCampaigns";
import { withLoggingOfTiming } from "../../../db/withLoggingOfTiming";
import type { CampaignDirectoryScope } from "./campaignsApiSlice";

const loadLatestCampaigns =
  import.meta.env.MODE === "visual-regression" ?
    withLoggingOfTiming(
      (_db: CampaignDbClient, options: { publishedOnly: boolean }) =>
        `campaign directory (publishedOnly: ${options.publishedOnly})`,
      getAllUsersLatestCampaigns,
    )
  : getAllUsersLatestCampaigns;

/**
 * every user's latest campaigns, from the db
 */
export const loadCampaignDirectory = async (
  scope: CampaignDirectoryScope,
): Promise<CampaignDirectory> =>
  loadLatestCampaigns(await importCampaignDbClient(), {
    publishedOnly: scope === "published",
  });
