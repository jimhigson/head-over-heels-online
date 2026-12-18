import { mutate } from "swr";

import type { CampaignGetLocator } from "../../../db/campaign";
import type { Campaign } from "../../../model/modelTypes";
import { campaignSwrKey, fetchCampaignForSwr } from "./campaignSwrKey";

/**
 * load a campaign into the swr cache, where components read the one being
 * played. A campaign the cache already holds is reused, not fetched again
 */
export const loadCampaignIntoSwrCache = async <RoomId extends string>(
  campaignLocator: CampaignGetLocator,
): Promise<Campaign<RoomId>> => {
  const key = campaignSwrKey(campaignLocator);
  const maybeCampaign = await mutate<Campaign<string>>(
    key,
    (cachedCampaign) => cachedCampaign ?? fetchCampaignForSwr(key),
    { revalidate: false },
  );
  if (import.meta.env.DEV && maybeCampaign === undefined) {
    throw new Error(
      `campaign ${JSON.stringify(campaignLocator)} was not put in the cache`,
    );
  }
  // loaded for the room ids the caller knows it has:
  return maybeCampaign! as Campaign<RoomId>;
};
