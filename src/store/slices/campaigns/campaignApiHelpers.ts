import type { Campaign, CampaignLocator } from "../../../model/modelTypes";
import { emptyObject } from "../../../utils/empty";
import type {
  ApiResult,
  RequestOptions,
} from "../../../utils/redux/api/createRequestThunks";
import { createSerialisableErrors } from "../../../utils/redux/createSerialisableErrors";
import { store } from "../../store";
import { loadCampaignsByLocator } from "./campaignsApiSlice";
import { selectMaybeCampaignPromise } from "./selectMaybeCampaignPromise";

/**
 * helper to load the campaign from the api slice,
 * select it from the store once it is loaded, then
 * run the async decompress on it
 */
export const loadCampaignFromApi = async <RoomId extends string>(
  campaignLocator: CampaignLocator,
  requestOptions: RequestOptions = emptyObject,
): Promise<ApiResult<Campaign<RoomId>>> => {
  const requestResult = await loadCampaignsByLocator(
    store,
    campaignLocator,
    requestOptions,
  );
  if (requestResult.status === "rejected") {
    return requestResult;
  }

  const maybeDecodeCampaignPromise = selectMaybeCampaignPromise<RoomId>(
    store.getState(),
    campaignLocator,
  );
  if (import.meta.env.DEV && maybeDecodeCampaignPromise === undefined) {
    throw new Error("campaign was loaded but is not in the store");
  }
  try {
    return { status: "fulfilled", value: await maybeDecodeCampaignPromise! };
  } catch (e) {
    return {
      status: "rejected",
      reason: createSerialisableErrors(
        new Error("could not decode the campaign", { cause: e }),
      ),
    };
  }
};
