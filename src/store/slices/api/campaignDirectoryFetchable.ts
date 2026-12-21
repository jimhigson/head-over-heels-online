import type { CampaignDirectory } from "../../../db/getAllUsersLatestCampaigns";
import type { CampaignDirectoryScope } from "./apiSlice";
import type { Fetchable } from "./fetchThunk";
import { importLoadCampaignDirectoryThunkOnce } from "./loadCampaignDirectoryThunk.import";

export const campaignDirectoryFetchable: Fetchable<
  CampaignDirectoryScope,
  CampaignDirectory
> = {
  requestKey(scope) {
    return `directory/${scope}`;
  },
  select(state, scope) {
    return state.api.campaignDirectories[scope];
  },
  fetchAndStoreThunk(scope) {
    return async (dispatch) => {
      const { loadCampaignDirectoryThunk } =
        await importLoadCampaignDirectoryThunkOnce();
      return dispatch(loadCampaignDirectoryThunk(scope));
    };
  },
};
