import { campaignToDbCampaign, saveCampaignToDb } from "../../../db/campaign";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import { compressCampaignObject } from "../../../db/compressCampaignObject";
import type { EditorCampaign } from "../../../editor/editorTypes";
import { campaignSource } from "../../../model/campaignSource";
import {
  type Campaign,
  campaignFormatVersion,
  type CampaignLocator,
} from "../../../model/modelTypes";
import { emptyObject } from "../../../utils/empty";
import type {
  ApiResult,
  RequestOptions,
} from "../../../utils/redux/api/createRequestThunks";
import { createSerialisableErrors } from "../../../utils/redux/createSerialisableErrors";
import { editorStore, store } from "../../store";
import {
  type CampaignNameLocator,
  campaignsApi,
  makeCampaignRequestThunk,
  makeLatestCampaignVersionRequestThunk,
  makeOriginalCampaignRequestThunk,
} from "./campaignsApiSlice";
import { selectMaybeCampaignPromise } from "./selectMaybeCampaignPromise";

const {
  apiRequestThunk,
  slice: {
    actions: { dataLoaded },
  },
} = campaignsApi;

/**
 * loads into the store what the campaign is decoded from
 */
const requestCampaignSource = async (
  campaignLocator: CampaignLocator,
  requestOptions: RequestOptions,
): Promise<ApiResult<unknown>> => {
  const source = campaignSource(campaignLocator);
  switch (source) {
    case "original":
      return store.dispatch(
        makeOriginalCampaignRequestThunk(undefined, requestOptions),
      );
    case "dataUrl":
      // nothing to request - the campaign is encoded in the locator's name:
      return { type: "fulfilled", data: campaignLocator.campaignName };
    case "db":
      return store.dispatch(
        makeCampaignRequestThunk(campaignLocator, requestOptions),
      );
    default:
      return source satisfies never;
  }
};

/**
 * loads and decodes a campaign from wherever its locator says it is. Never
 * throws: a failed request or decode is a rejected result
 */
export const loadCampaignFromApi = async <RoomId extends string>(
  campaignLocator: CampaignLocator,
  requestOptions: RequestOptions = emptyObject,
): Promise<ApiResult<Campaign<RoomId>>> => {
  const requestResult = await requestCampaignSource(
    campaignLocator,
    requestOptions,
  );
  if (requestResult.type === "rejected") {
    return requestResult;
  }

  const maybeCampaignPromise = selectMaybeCampaignPromise<RoomId>(
    store.getState(),
    campaignLocator,
  );
  if (import.meta.env.DEV && maybeCampaignPromise === undefined) {
    throw new Error(
      "campaign was loaded but what it decodes from is not in the store",
    );
  }
  try {
    return { type: "fulfilled", data: await maybeCampaignPromise! };
  } catch (e) {
    return {
      type: "rejected",
      errors: createSerialisableErrors(
        new Error("could not decode the campaign", { cause: e }),
      ),
    };
  }
};

/**
 * fresh (uncached) lookup of the latest version the db holds for a
 * (user, campaign) - 0 if it has never been saved
 */
export const getLatestCampaignVersionViaApi = async (
  locator: CampaignNameLocator,
) =>
  editorStore.dispatch(
    makeLatestCampaignVersionRequestThunk(locator, {
      forceNewRequest: true,
    }),
  );

/**
 * Save a campaign as a new version, tracking the request in the api slice.
 * A saved version is kept as the campaign's latest, and as a campaign.
 * A refused save (eg a conflict) is still a fulfilled result, with `ok: false`
 * in its data
 */
export const saveCampaignViaApi = async (
  campaign: EditorCampaign,
  { baseVersion, force }: { baseVersion: null | number; force: boolean },
) => {
  const { campaignName: maybeCampaignName, userId } = campaign.locator;
  if (import.meta.env.DEV && maybeCampaignName === undefined) {
    throw new Error("can not save a campaign without a name");
  }
  const campaignNameLocator: CampaignNameLocator = {
    userId,
    campaignName: maybeCampaignName!,
  };

  return editorStore.dispatch(
    apiRequestThunk(
      {
        endpoint: "latestCampaignVersion",
        args: campaignNameLocator,
        method: "post",
      },
      async (dispatch) => {
        const savedRow = {
          name: campaignNameLocator.campaignName,
          data: await compressCampaignObject(campaignToDbCampaign(campaign)),
          published: campaign.meta?.published ?? false,
        };
        const saveResult = await saveCampaignToDb(
          await importCampaignDbClient(),
          savedRow,
          { baseVersion, force },
        );
        if (saveResult.ok) {
          const { version } = saveResult;
          dispatch(
            dataLoaded({
              endpoint: "latestCampaignVersion",
              args: campaignNameLocator,
              data: version,
            }),
          );
          dispatch(
            dataLoaded({
              endpoint: "campaign",
              args: { ...campaignNameLocator, version },
              data: {
                ...savedRow,
                created_by: userId,
                format_version: campaignFormatVersion,
                version,
              },
            }),
          );
        }
        return saveResult;
      },
    ),
  );
};
