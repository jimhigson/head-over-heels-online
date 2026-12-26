import { useMemo } from "preact/hooks";

import { originalUserId } from "../../../gameInfo";
import { useLatestCampaignVersionRequest } from "../../../store/slices/campaigns/campaignsApiSlice";
import { useEditorAppSelector } from "../../../store/store";
import { skipRequest } from "../../../utils/redux/api/createUseRequest";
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

  // memoised so the request is made only when the campaign changes:
  const requestArgs = useMemo(
    () =>
      (
        campaignName !== undefined &&
        userId !== originalUserId &&
        !campaignName.startsWith("data:")
      ) ?
        { userId, campaignName }
      : skipRequest,
    [userId, campaignName],
  );

  const { data: latest } = useLatestCampaignVersionRequest(requestArgs);

  return {
    isStale: latest !== undefined && latest > currentCampaignVersion,
    ours: currentCampaignVersion,
    latest,
  };
};
