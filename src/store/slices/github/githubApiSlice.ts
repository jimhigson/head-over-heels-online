import type { components } from "@octokit/openapi-types";

import { clearAllReducer } from "../../../utils/redux/api/clearAllReducer";
import { createApi } from "../../../utils/redux/api/createApi";
import { clearAllData } from "../clearAllData";

export type Release = components["schemas"]["release"];

const latestReleaseUrl =
  "https://api.github.com/repos/jimhigson/head-over-heels-online/releases/latest";

/**
 * what GitHub knows about the game's repo
 */
export const githubApi = createApi({
  name: "github",
  endpoints: {
    latestRelease: {
      async load() {
        const response = await fetch(latestReleaseUrl);
        if (!response.ok) {
          throw new Error(
            `latest release request failed with status ${response.status}`,
          );
        }
        return (await response.json()) as Release;
      },
    },
  },
  extraReducers(builder) {
    builder.addCase(clearAllData, clearAllReducer);
  },
});

export const { selectGithubLatestRelease, useGithubLatestReleaseRequest } =
  githubApi;
