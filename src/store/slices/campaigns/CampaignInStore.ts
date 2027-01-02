import type { CampaignDbRowDao } from "../../../db/campaign";
import type { Campaign } from "../../../model/modelTypes";

/**
 * a campaign, as it is kept once loaded. Those from the db are kept as their row,
 * so stay compressed
 */
export type CampaignInStore =
  | { type: "campaign"; campaign: Campaign<string> }
  | { type: "campaignDbRowDao"; campaignDbRowDao: CampaignDbRowDao };
