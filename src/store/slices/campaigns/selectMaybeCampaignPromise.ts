import type { Campaign, CampaignLocator } from "../../../model/modelTypes";
import {
  selectCampaignsByLocator,
  type StateWithCampaigns,
} from "./campaignsApiSlice";
import { stableCampaignPromise } from "./stableCampaignPromise";

/**
 * if the campaign in @param campaignLocator has been loaded, returns
 * a stable promise to decode it, otherwise undefined
 */
export const selectMaybeCampaignPromise = <RoomId extends string>(
  state: StateWithCampaigns,
  campaignLocator: CampaignLocator,
): Promise<Campaign<RoomId>> | undefined => {
  const maybeCampaignInStore = selectCampaignsByLocator(state, campaignLocator);
  return maybeCampaignInStore === undefined ? undefined : (
      (stableCampaignPromise(maybeCampaignInStore) as Promise<Campaign<RoomId>>)
    );
};
