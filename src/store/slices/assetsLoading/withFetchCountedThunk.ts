import type { AppThunk } from "../../store";
import { fetchFinished, fetchStarted } from "./assetsLoadingSlice";

/**
 * runs `fetching` while it is counted as a request in flight, so the loading
 * indicator shows. Any error from `fetching` is re-thrown
 */
export const withFetchCountedThunk =
  <T>(fetching: () => Promise<T>): AppThunk<Promise<T>> =>
  async (dispatch) => {
    dispatch(fetchStarted());
    try {
      return await fetching();
    } finally {
      dispatch(fetchFinished());
    }
  };
