import { campaignsPersistedReducer } from "../persist/persist";
import { campaignsApi } from "./campaigns/campaignsApiSlice";
import { githubApi } from "./github/githubApiSlice";

/**
 * the apis that both the game's and the editor's stores have
 */
export const apiReducers = {
  [campaignsApi.slice.reducerPath]: campaignsPersistedReducer,
  [githubApi.slice.reducerPath]: githubApi.slice.reducer,
};
