import { originalCampaignLocator } from "../../gameInfo";
import {
  campaignRequestKey,
  selectIsAnyRequestPending,
} from "../slices/api/apiSlice";
import { selectAssetsLoadingCount } from "../slices/assetsLoading/assetsLoadingSlice";
import { selectIsSmoothingInProgress } from "../slices/smoothing/smoothingSlice";
import type { GameRootState } from "../store";

/**
 * Check if any api requests or game assets loading operations are currently in progress
 */
export const selectIsLoading = (state: GameRootState): boolean =>
  selectIsAnyRequestPending(state) || selectAssetsLoadingCount(state) > 0;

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
    // the original campaign is loaded via game assets, not the db:
    campaignLocator !== originalCampaignLocator &&
    state.api.requests[campaignRequestKey(campaignLocator)]?.type === "pending"
  );
};
