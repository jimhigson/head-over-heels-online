import { useEffect } from "preact/hooks";

import { buildInfo } from "./buildInfo";
import { parseMajorVersion } from "./parseMajorVersion";
import { latestReleaseFetchable } from "./store/slices/api/latestReleaseFetchable";
import { skipFetch, useFetched } from "./store/slices/api/useFetched";

const { version: deployedVersion, majorVersion: deployedMajor } = buildInfo;

/**
 * what this build is and where it came from, and whether a newer major
 * release is out (`undefined` until the latest release is known)
 */
export const useGitRepoInfo = () => {
  const { data: latestRelease } = useFetched(
    latestReleaseFetchable,
    // e2e must not depend on GitHub's rate-limited api:
    import.meta.env.MODE === "visual-regression" ? skipFetch : undefined,
  );

  const latestTag = latestRelease?.tag_name;
  const latestMajor =
    latestTag === undefined ? undefined : parseMajorVersion(latestTag);
  const isOutdated =
    latestMajor === undefined ? undefined : latestMajor > deployedMajor;

  useEffect(() => {
    if (isOutdated) {
      console.warn(
        `current game version at ${deployedMajor} (from "${deployedVersion}") but latest is ${latestMajor} (from "${latestTag}")`,
      );
    }
  }, [isOutdated, latestMajor, latestTag]);

  return { ...buildInfo, isOutdated };
};
