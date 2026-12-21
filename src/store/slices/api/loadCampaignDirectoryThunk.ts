import type { CampaignDbClient } from "../../../db/CampaignDbClient";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import {
  type CampaignDirectory,
  getAllUsersLatestCampaigns,
} from "../../../db/getAllUsersLatestCampaigns";
import { withLoggingOfTiming } from "../../../db/withLoggingOfTiming";
import type { AppThunk } from "../../store";
import {
  campaignDirectoryLoaded,
  type CampaignDirectoryScope,
} from "./apiSlice";
import { fetchedOrStored } from "./fetchedOrStored";

const loadCampaignDirectory =
  import.meta.env.MODE === "visual-regression" ?
    withLoggingOfTiming(
      (_db: CampaignDbClient, options: { publishedOnly: boolean }) =>
        `campaign directory (publishedOnly: ${options.publishedOnly})`,
      getAllUsersLatestCampaigns,
    )
  : getAllUsersLatestCampaigns;

/**
 * load every user's latest campaigns into the store
 */
export const loadCampaignDirectoryThunk =
  (scope: CampaignDirectoryScope): AppThunk<Promise<CampaignDirectory>> =>
  async (dispatch, getState) => {
    // from the db, or the directory kept from an earlier load if offline:
    const campaignDirectory = await fetchedOrStored(
      async () =>
        loadCampaignDirectory(await importCampaignDbClient(), {
          publishedOnly: scope === "published",
        }),
      getState().api.campaignDirectories[scope],
    );
    dispatch(campaignDirectoryLoaded({ scope, campaignDirectory }));
    return campaignDirectory;
  };
