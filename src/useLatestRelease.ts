import type { components } from "@octokit/openapi-types";
import useSWR from "swr";
import useSWRImmutable from "swr/immutable";

type Release = components["schemas"]["release"];

const latestReleaseUrl =
  "https://api.github.com/repos/jimhigson/head-over-heels-online/releases/latest";

const fetchLatestRelease = async (url: string): Promise<Release> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`fetching ${url} failed with status ${response.status}`);
  }
  return (await response.json()) as Release;
};

/**
 * the game's latest release on github - undefined until it is known
 */
export const useLatestRelease = (): Release | undefined =>
  useSWRImmutable(
    // e2e must not depend on GitHub's rate-limited api:
    import.meta.env.MODE === "visual-regression" ? null : latestReleaseUrl,
    fetchLatestRelease,
  ).data;

/**
 * the game's latest release, if it has already been fetched - never fetches it
 */
export const useLatestReleaseIfFetched = (): Release | undefined =>
  // no fetcher: only read what the cache already holds
  useSWR<Release>(latestReleaseUrl).data;
