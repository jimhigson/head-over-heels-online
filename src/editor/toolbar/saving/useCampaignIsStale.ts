import { useMemo } from "preact/hooks";

import { originalUserId } from "../../../gameInfo";
import { latestCampaignVersionFetchable } from "../../../store/slices/api/latestCampaignVersionFetchable";
import { skipFetch, useFetched } from "../../../store/slices/api/useFetched";
import { useEditorAppSelector } from "../../../store/store";
import { selectCurrentCampaignVersion } from "../../slice/levelEditorSlice";

export type CampaignStaleness = {
  /** true when the db holds a newer version than the one we have loaded */
  isStale: boolean;
  /** the version we have loaded */
  ours: number;
  /** the db's latest version, or undefined while unknown (loading/offline/skipped) */
  latest: number | undefined;
};

/**
 * Compares the version of the loaded campaign (authoritative in the store) with
 * the db's latest.
 */
export const useCampaignIsStale = (): CampaignStaleness => {
  const currentCampaignVersion = useEditorAppSelector(
    selectCurrentCampaignVersion,
  );
  // only the locator, so edits to the campaign's rooms don't re-render:
  const { userId, campaignName } = useEditorAppSelector(
    (state) => state.levelEditor.campaignInProgress.locator,
  );

  // memoised so the fetch is asked for only when the campaign changes:
  const fetchArg = useMemo(
    () =>
      (
        campaignName !== undefined &&
        userId !== originalUserId &&
        !campaignName.startsWith("data:")
      ) ?
        { userId, campaignName }
      : skipFetch,
    [userId, campaignName],
  );

  const { data: latest } = useFetched(latestCampaignVersionFetchable, fetchArg);

  return {
    isStale: latest !== undefined && latest > currentCampaignVersion,
    ours: currentCampaignVersion,
    latest,
  };
};
