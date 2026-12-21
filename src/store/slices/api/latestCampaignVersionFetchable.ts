import { getLatestCampaignVersion } from "../../../db/campaign";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import type { CampaignLocator } from "../../../model/modelTypes";
import { campaignNameKey, latestCampaignVersionLoaded } from "./apiSlice";
import type { Fetchable } from "./fetchThunk";

/**
 * the latest version the db holds for a (user, campaign) - 0 if it has never
 * been saved
 */
export const latestCampaignVersionFetchable: Fetchable<
  Pick<CampaignLocator, "campaignName" | "userId">,
  number
> = {
  requestKey(campaignLocator) {
    return `latestCampaignVersion/${campaignNameKey(campaignLocator)}`;
  },
  select(state, campaignLocator) {
    return state.api.latestCampaignVersions[campaignNameKey(campaignLocator)];
  },
  fetchAndStoreThunk(campaignLocator) {
    return async (dispatch) => {
      const latestVersion = await getLatestCampaignVersion(
        await importCampaignDbClient(),
        campaignLocator,
      );
      dispatch(latestCampaignVersionLoaded({ campaignLocator, latestVersion }));
      return latestVersion;
    };
  },
};
