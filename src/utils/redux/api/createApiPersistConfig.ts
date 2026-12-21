import createTransform from "redux-persist/es/createTransform";
import autoMergeLevel2 from "redux-persist/es/stateReconciler/autoMergeLevel2";
import type { PersistConfig } from "redux-persist/es/types";

import { entries, fromEntries } from "../../entries";
import type {
  ApiCacheFor,
  ApiEndpointsDefinition,
  ApiStateFor,
  EndpointDefinitionsFor,
  EndpointName,
} from "./types";

/**
 * the parts of a redux-persist config that keep an api's `persist` endpoints
 * between sessions. The store adds its own key, version and storage
 */
export const createApiPersistConfig = <
  Endpoints extends ApiEndpointsDefinition,
>(
  endpointDefinitions: EndpointDefinitionsFor<Endpoints>,
): Pick<
  PersistConfig<ApiStateFor<Endpoints>>,
  "stateReconciler" | "transforms" | "whitelist"
> => ({
  // not requests, so each is made again once per session:
  whitelist: ["cache"],
  transforms: [
    createTransform<ApiCacheFor<Endpoints>, ApiCacheFor<Endpoints>>(
      (cache) =>
        fromEntries(
          entries(cache as Record<EndpointName<Endpoints>, unknown>).filter(
            ([endpoint]) => endpointDefinitions[endpoint].persist,
          ),
        ) as ApiCacheFor<Endpoints>,
      null,
      { whitelist: ["cache"] },
    ),
  ],
  // the persisted part of the cache merges into the cache's initial state:
  stateReconciler: autoMergeLevel2,
});
