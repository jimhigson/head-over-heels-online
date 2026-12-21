import { campaignSource } from "../../model/campaignSource";
import { keys } from "../../utils/entries";
import { isAnyApiRequestPending } from "../../utils/redux/api/createApiSlice";
import { apiReducers } from "../slices/apiReducers";
import { selectAssetsLoadingCount } from "../slices/assetsLoading/assetsLoadingSlice";
import { campaignsApi } from "../slices/campaigns/campaignsApiSlice";
import { selectIsSmoothingInProgress } from "../slices/smoothing/smoothingSlice";
import type { GameRootState } from "../store";

/**
 * Check if any api requests or game assets loading operations are currently in progress
 */
export const selectIsLoading = (state: GameRootState): boolean =>
  keys(apiReducers).some((apiName) => isAnyApiRequestPending(state[apiName])) ||
  selectAssetsLoadingCount(state) > 0;

/**
 * Check if game assets or the current campaign are loading.
 * Unlike selectIsLoading, this excludes background preloads
 * like the community campaigns list.
 */
export const selectIsGameLoading = (state: GameRootState): boolean => {
  // Check if game assets are loading, or the spritesheet being smoothed
  const hasAssetsLoading =
    selectAssetsLoadingCount(state) > 0 || selectIsSmoothingInProgress(state);
  if (hasAssetsLoading) {
    return true;
  }

  // Check if the current campaign is still loading
  const { campaignLocator } = state.gameInPlay.gameInPlay;
  return (
    campaignLocator !== undefined &&
    // the original campaign is loaded via game assets, and a data url's is
    // in its locator - only db campaigns are requested:
    campaignSource(campaignLocator) === "db" &&
    campaignsApi.slice.selectors.selectRequestStatus(state, {
      endpoint: "campaign",
      args: campaignLocator,
      method: "get",
    })?.type === "pending"
  );
};
