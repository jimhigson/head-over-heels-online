import type { CampaignLocator } from "../../../model/modelTypes";

/**
 * the swr key the latest version the db holds for a campaign is cached under
 */
export type LatestCampaignVersionSwrKey = readonly [
  "latestCampaignVersion",
  userId: CampaignLocator["userId"],
  campaignName: CampaignLocator["campaignName"],
];

export const latestCampaignVersionSwrKey = ({
  userId,
  campaignName,
}: Pick<
  CampaignLocator,
  "campaignName" | "userId"
>): LatestCampaignVersionSwrKey => [
  "latestCampaignVersion",
  userId,
  campaignName,
];
