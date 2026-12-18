import useSWR from "swr";

import { originalUserId } from "../../../gameInfo";
import { getLatestCampaignVersionViaApi } from "../../../store/slices/campaigns/campaignApiHelpers";
import {
  type LatestCampaignVersionSwrKey,
  latestCampaignVersionSwrKey,
} from "../../../store/slices/campaigns/latestCampaignVersionSwrKey";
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

const fetchLatestCampaignVersion = ([
  ,
  userId,
  campaignName,
]: LatestCampaignVersionSwrKey) =>
  getLatestCampaignVersionViaApi({ userId, campaignName });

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

  const latestVersionKey: LatestCampaignVersionSwrKey | null =
    (
      campaignName !== undefined &&
      userId !== originalUserId &&
      !campaignName.startsWith("data:")
    ) ?
      latestCampaignVersionSwrKey({ userId, campaignName })
    : null;

  // checked again on focus, so a version saved elsewhere meanwhile shows:
  const { data: latest } = useSWR(latestVersionKey, fetchLatestCampaignVersion);

  return {
    isStale: latest !== undefined && latest > currentCampaignVersion,
    ours: currentCampaignVersion,
    latest,
  };
};
