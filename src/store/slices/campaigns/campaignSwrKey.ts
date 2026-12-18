import type { CampaignGetLocator } from "../../../db/campaign";
import type { Campaign } from "../../../model/modelTypes";
import { importLoadCampaignOnce } from "./loadCampaign.import";

/**
 * the swr key a campaign is cached under: its locator's parts, as plain values
 */
export type CampaignSwrKey = readonly [
  "campaign",
  userId: CampaignGetLocator["userId"],
  campaignName: CampaignGetLocator["campaignName"],
  version: CampaignGetLocator["version"],
];

export const campaignSwrKey = ({
  userId,
  campaignName,
  version,
}: CampaignGetLocator): CampaignSwrKey => [
  "campaign",
  userId,
  campaignName,
  version,
];

/**
 * load the campaign a swr key is for
 */
export const fetchCampaignForSwr = async ([
  ,
  userId,
  campaignName,
  version,
]: CampaignSwrKey): Promise<Campaign<string>> => {
  const { loadCampaign } = await importLoadCampaignOnce();
  return await loadCampaign({ userId, campaignName, version });
};
