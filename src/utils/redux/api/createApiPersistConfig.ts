import createTransform from "redux-persist/es/createTransform";
import autoMergeLevel2 from "redux-persist/es/stateReconciler/autoMergeLevel2";
import type { PersistConfig } from "redux-persist/es/types";

import { transformObject } from "../../transformObject";
import type {
  ApiCacheFor,
  ApiEndpointsDefinition,
  ApiStateFor,
  EndpointDefinitionsFor,
} from "./types";

/**
 * the parts of a redux-persist config that keep an api's data between sessions,
 * as each endpoint's `persist` says. The store adds its own key, version and
 * storage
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
        transformObject(cache, ([endpoint, kept]) => {
          const { persist } = endpointDefinitions[endpoint];
          if (persist === undefined) {
            return undefined;
          }
          return [
            endpoint,
            persist === true ? kept : (
              transformObject(kept, ([key, data]) =>
                persist(data, kept) ? [key, data] : undefined,
              )
            ),
          ];
        }),
      null,
      { whitelist: ["cache"] },
    ),
  ],
  // the persisted part of the cache merges into the cache's initial state:
  stateReconciler: autoMergeLevel2,
});
