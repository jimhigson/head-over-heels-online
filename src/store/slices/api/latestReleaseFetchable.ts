import { latestReleaseLoaded, type Release } from "./apiSlice";
import type { Fetchable } from "./fetchThunk";

const latestReleaseUrl =
  "https://api.github.com/repos/jimhigson/head-over-heels-online/releases/latest";

export const latestReleaseFetchable: Fetchable<void, Release> = {
  requestKey() {
    return "latestRelease";
  },
  select(state) {
    return state.api.latestRelease;
  },
  fetchAndStoreThunk() {
    return async (dispatch) => {
      const response = await fetch(latestReleaseUrl);
      if (!response.ok) {
        throw new Error(
          `latest release request failed with status ${response.status}`,
        );
      }
      const release = (await response.json()) as Release;
      dispatch(latestReleaseLoaded(release));
      return release;
    };
  },
};
