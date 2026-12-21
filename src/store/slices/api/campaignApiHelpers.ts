import {
  type CampaignGetLocator,
  saveCampaignToDb,
} from "../../../db/campaign";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import type { EditorCampaign } from "../../../editor/editorTypes";
import type { Campaign, CampaignLocator } from "../../../model/modelTypes";
import { emptyObject } from "../../../utils/empty";
import { editorStore, store } from "../../store";
import { apiRequestThunk, type ApiResult } from "./apiRequestThunk";
import { campaignFetchable } from "./campaignFetchable";
import { type FetchOptions, fetchThunk } from "./fetchThunk";
import { latestCampaignVersionFetchable } from "./latestCampaignVersionFetchable";

/**
 * a simple loader function using the api slice, and dispatching to the store
 */
export const loadCampaignFromApi = async <RoomId extends string>(
  campaignLocator: CampaignGetLocator,
  fetchOptions: FetchOptions = emptyObject,
) => {
  const result = await store.dispatch(
    fetchThunk(campaignFetchable, campaignLocator, fetchOptions),
  );

  return result as ApiResult<Campaign<RoomId>>;
};

/**
 * fresh (uncached) lookup of the latest version the db holds for a
 * (user, campaign) - 0 if it has never been saved
 */
export const getLatestCampaignVersionViaApi = async (
  locator: Pick<CampaignLocator, "campaignName" | "userId">,
) =>
  editorStore.dispatch(
    fetchThunk(latestCampaignVersionFetchable, locator, {
      forceRefetch: true,
    }),
  );

/**
 * Save a campaign, tracking the request in the api slice
 */
export const saveCampaignViaApi = async (
  campaign: EditorCampaign,
  { baseVersion, force }: { baseVersion: null | number; force: boolean },
) =>
  editorStore.dispatch(
    apiRequestThunk("saveCampaign", async () =>
      saveCampaignToDb(await importCampaignDbClient(), campaign, {
        baseVersion,
        force,
      }),
    ),
  );
