import { selectorHook } from "../../utils/preact/selectorHook";
import {
  selectIsGameLoading,
  selectIsLoading,
} from "../selectors/loadingSelectors";

/**
 * Hook to check if any game assets or requests to the servers are loading
 */
export const useIsLoading = selectorHook(selectIsLoading);

/**
 * Hook to check if game assets or the current campaign are loading.
 * Unlike useIsLoading, this excludes background requests like the community campaigns list.
 */
export const useIsGameLoading = selectorHook(selectIsGameLoading);
