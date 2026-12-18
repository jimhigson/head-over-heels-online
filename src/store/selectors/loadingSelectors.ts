import {
  selectAssetsLoadingCount,
  selectFetchCount,
} from "../slices/assetsLoading/assetsLoadingSlice";
import { selectIsSmoothingInProgress } from "../slices/smoothing/smoothingSlice";
import type { GameRootState } from "../store";

/**
 * Check if any game assets or requests to the servers are loading
 */
export const selectIsLoading = (state: GameRootState): boolean =>
  selectAssetsLoadingCount(state) > 0 || selectFetchCount(state) > 0;

/**
 * Check if game assets are loading, or the spritesheet being smoothed.
 * Unlike selectIsLoading, this excludes background requests
 * like the community campaigns list.
 */
export const selectIsGameLoading = (state: GameRootState): boolean =>
  selectAssetsLoadingCount(state) > 0 || selectIsSmoothingInProgress(state);
