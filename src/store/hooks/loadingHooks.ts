import { selectorHook } from "../../utils/preact/selectorHook";
import {
  selectIsGameLoading,
  selectIsLoading,
} from "../selectors/loadingSelectors";

/**
 * Hook to check if any api requests or assets are currently loading
 */
export const useIsLoading = selectorHook(selectIsLoading);

/**
 * Hook to check if game assets or the current campaign are loading.
 * Unlike useIsLoading, this excludes background preloads like the community campaigns list.
 */
export const useIsGameLoading = selectorHook(selectIsGameLoading);
