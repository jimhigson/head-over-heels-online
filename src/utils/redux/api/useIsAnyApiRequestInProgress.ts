import { useSelector } from "react-redux";

import {
  type InProgressOptions,
  selectIsAnyApiRequestInProgress,
} from "./createApiSlice";

/**
 * is there a request in progress to any of the apis in the store
 */
export const useIsAnyApiRequestInProgress = (
  options?: InProgressOptions,
): boolean =>
  useSelector((state: object) =>
    selectIsAnyApiRequestInProgress(state, options),
  );
