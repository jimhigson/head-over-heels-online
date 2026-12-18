import { createSlice } from "@reduxjs/toolkit";

import { clearAllData } from "../clearAllData";

export type AssetsLoadingState = {
  count: number;
  /**
   * requests to the db and auth servers in flight
   */
  fetchCount: number;
};

const initialState: AssetsLoadingState = {
  count: 0,
  fetchCount: 0,
};

/**
 * Slice for tracking loading: game assets (e.g. es6 lazy loading of sprites,
 * sounds, and game code) and requests to the servers
 */
export const assetsLoadingSlice = createSlice({
  name: "assetsLoading",
  initialState,
  reducers: {
    assetsLoadingStarted(state) {
      state.count++;
    },
    assetsLoadingFinished(state) {
      state.count = Math.max(0, state.count - 1);
    },
    fetchStarted(state) {
      state.fetchCount++;
    },
    fetchFinished(state) {
      state.fetchCount = Math.max(0, state.fetchCount - 1);
    },
  },
  extraReducers(builder) {
    builder.addCase(clearAllData, () => initialState);
  },
  selectors: {
    selectAssetsLoadingCount(state: AssetsLoadingState) {
      return state.count;
    },
    selectFetchCount(state: AssetsLoadingState) {
      return state.fetchCount;
    },
  },
});

export const {
  assetsLoadingStarted,
  assetsLoadingFinished,
  fetchStarted,
  fetchFinished,
} = assetsLoadingSlice.actions;
export const { selectAssetsLoadingCount, selectFetchCount } =
  assetsLoadingSlice.selectors;
