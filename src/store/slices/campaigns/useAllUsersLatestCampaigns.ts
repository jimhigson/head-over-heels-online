import useSWR from "swr";
import useSWRImmutable from "swr/immutable";

import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import type { CampaignDirectory } from "../../../db/getAllUsersLatestCampaigns";
import { importGetAllUsersLatestCampaignsCachedOnce } from "../../../db/getAllUsersLatestCampaignsCached.import";

/**
 * the swr key the directory of every user's latest campaigns is cached under
 */
export type AllUsersLatestCampaignsSwrKey = readonly [
  "allUsersLatestCampaigns",
  publishedOnly: boolean,
];

export const allUsersLatestCampaignsSwrKey = (
  publishedOnly: boolean,
): AllUsersLatestCampaignsSwrKey => ["allUsersLatestCampaigns", publishedOnly];

/**
 * load the directory of every user's latest campaigns
 */
export const fetchAllUsersLatestCampaigns = async ([
  ,
  publishedOnly,
]: AllUsersLatestCampaignsSwrKey): Promise<CampaignDirectory> => {
  const { getAllUsersLatestCampaignsCached } =
    await importGetAllUsersLatestCampaignsCachedOnce();
  return await getAllUsersLatestCampaignsCached(
    await importCampaignDbClient(),
    { publishedOnly },
  );
};

/**
 * every user's latest campaign - any already cached shows at once, while it is
 * fetched again as a component using it mounts
 */
export const useAllUsersLatestCampaigns = (
  /**
   * leave out campaigns their authors haven't published
   */
  publishedOnly: boolean,
) =>
  useSWR(
    allUsersLatestCampaignsSwrKey(publishedOnly),
    fetchAllUsersLatestCampaigns,
  );

/**
 * fetch every user's latest campaign into the cache, unless it is already
 * there, so lists of them show sooner
 */
export const usePrefetchAllUsersLatestCampaigns = (
  /**
   * leave out campaigns their authors haven't published
   */
  publishedOnly: boolean,
) => {
  useSWRImmutable(
    allUsersLatestCampaignsSwrKey(publishedOnly),
    fetchAllUsersLatestCampaigns,
  );
};
