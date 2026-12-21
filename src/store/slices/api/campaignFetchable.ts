import type { CampaignGetLocator } from "../../../db/campaign";
import type { Campaign } from "../../../model/modelTypes";
import { campaignRequestKey, selectMaybeLoadedCampaign } from "./apiSlice";
import type { Fetchable } from "./fetchThunk";
import { importLoadCampaignThunkOnce } from "./loadCampaignThunk.import";

export const campaignFetchable: Fetchable<
  CampaignGetLocator,
  Campaign<string>
> = {
  requestKey(campaignLocator) {
    return campaignRequestKey(campaignLocator);
  },
  select(state, campaignLocator) {
    return selectMaybeLoadedCampaign(state, campaignLocator);
  },
  fetchAndStoreThunk(campaignLocator) {
    return async (dispatch) => {
      const { loadCampaignThunk } = await importLoadCampaignThunkOnce();
      return dispatch(loadCampaignThunk(campaignLocator));
    };
  },
};
