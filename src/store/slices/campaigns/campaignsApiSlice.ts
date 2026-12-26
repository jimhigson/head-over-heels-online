import {
  type CampaignRow,
  getLatestCampaignVersion,
} from "../../../db/campaign";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import { getUsername } from "../../../db/getUsername";
import type { CampaignLocator } from "../../../model/modelTypes";
import { loadOriginalCampaign } from "../../../originalCampaign/loadOriginalCampaign";
import { createApi } from "../../../utils/redux/api/createApi";
import { listenerMiddleware } from "../../listenerMiddleware";
import { clearAllData } from "../clearAllData";
import { importLoadCampaignDirectoryOnce } from "./loadCampaignDirectory.import";
import { importLoadCampaignRowOnce } from "./loadCampaignRow.import";

/**
 * which campaigns a campaign directory lists
 */
export type CampaignDirectoryScope = "all" | "published";

export type CampaignNameLocator = Pick<
  CampaignLocator,
  "campaignName" | "userId"
>;

/**
 * campaigns, and what is known about them and their owners
 */
export const campaignsApi = createApi({
  name: "campaigns",
  startListening: listenerMiddleware.startListening,
  endpoints: {
    /**
     * a campaign's row from the db - decoded by `campaignOfRow`
     */
    campaign: {
      async load(campaignLocator: CampaignLocator) {
        return (await importLoadCampaignRowOnce()).loadCampaignRow(
          campaignLocator,
        );
      },
      // by its actual version, never as 'the latest':
      keepUnder: ({
        created_by: userId,
        name: campaignName,
        version,
      }: CampaignRow) => ({ userId, campaignName, version }),
      findKept(
        campaignRows: Iterable<CampaignRow>,
        { userId, campaignName, version }: CampaignLocator,
      ) {
        if (version !== -1) {
          return undefined;
        }
        // the latest was asked for - give the newest there is:
        let maybeNewestRow: CampaignRow | undefined;
        for (const campaignRow of campaignRows) {
          if (
            campaignRow.created_by === userId &&
            campaignRow.name === campaignName &&
            (maybeNewestRow === undefined ||
              campaignRow.version > maybeNewestRow.version)
          ) {
            maybeNewestRow = campaignRow;
          }
        }
        return maybeNewestRow;
      },
      // for playing offline:
      persist: true,
      fallbackToPreviousOnFailure: true,
    },
    /**
     * the original campaign, deployed with the game
     */
    originalCampaign: {
      // plain ts in dev, columnar blob + decoder in prod:
      load: () => loadOriginalCampaign(),
    },
    /**
     * every user's latest campaigns
     */
    campaignDirectory: {
      async load(scope: CampaignDirectoryScope) {
        return (await importLoadCampaignDirectoryOnce()).loadCampaignDirectory(
          scope,
        );
      },
      // for choosing a campaign offline:
      persist: true,
      fallbackToPreviousOnFailure: true,
    },
    /**
     * the latest version the db holds for a (user, campaign) - 0 if it has
     * never been saved
     */
    latestCampaignVersion: {
      load: async (campaignNameLocator: CampaignNameLocator) =>
        getLatestCampaignVersion(
          await importCampaignDbClient(),
          campaignNameLocator,
        ),
    },
    /**
     * a user's display name by their user id - null if they have none
     */
    username: {
      load: async (userId: string) =>
        getUsername(await importCampaignDbClient(), userId),
    },
  },
  extraReducers(builder) {
    builder.addCase(clearAllData, () => ({ cache: {}, requests: {} }));
  },
});

export const {
  useCampaignDirectoryRequest,
  useLatestCampaignVersionRequest,
  useUsernameRequest,
  makeCampaignDirectoryRequestThunk,
  makeCampaignRequestThunk,
  makeLatestCampaignVersionRequestThunk,
  makeOriginalCampaignRequestThunk,
} = campaignsApi;

const { selectIsAnyRequestPendingAt } = campaignsApi.slice.selectors;

export type StateWithCampaigns = Parameters<
  typeof campaignsApi.selectApiData
>[0];

export const selectIsAnyCampaignRequestPending = (state: StateWithCampaigns) =>
  selectIsAnyRequestPendingAt(state, "campaign") ||
  selectIsAnyRequestPendingAt(state, "originalCampaign");
