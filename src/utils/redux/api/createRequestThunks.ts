import type {
  ListenerMiddlewareInstance,
  ThunkDispatch,
  UnknownAction,
} from "@reduxjs/toolkit";

import { emptyObject } from "../../empty";
import {
  createSerialisableErrors,
  type SerialisableError,
} from "../createSerialisableErrors";
import type { ApiSliceFor, SelectApiDataFor } from "./createApiSlice";
import { makeRequestButFallbackToCache } from "./makeRequestButFallbackToCache";
import type {
  ApiDataFor,
  ApiEndpointsDefinition,
  ApiRequestFor,
  ApiThunkFor,
  EndpointDefinitionsFor,
  EndpointName,
  StateWithApiFor,
} from "./types";

export type ApiResult<Result> =
  | { data: Result; type: "fulfilled" }
  | { errors: SerialisableError[]; type: "rejected" };

export type RequestOptions = {
  /**
   * make a new request even if one succeeded already this session
   */
  forceNewRequest?: boolean;
};

/**
 * the request that loads an endpoint's data
 */
export const getRequest = <
  Endpoints extends ApiEndpointsDefinition,
  E extends EndpointName<Endpoints>,
>(
  endpoint: E,
  args: Endpoints[E]["args"],
) =>
  // generic endpoints can't be correlated with their args:
  ({ endpoint, args, method: "get" }) as unknown as ApiRequestFor<Endpoints>;

/**
 * the thunks that make requests, keeping their status in the slice
 */
export const createRequestThunks = <
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
>(
  {
    actions: { requestStarted, requestFulfilled, requestRejected, dataLoaded },
    selectors: { selectRequestStatus },
  }: ApiSliceFor<Endpoints, Name>,
  selectApiData: SelectApiDataFor<Endpoints, Name>,
  endpointDefinitions: EndpointDefinitionsFor<Endpoints>,
  /**
   * from a listener middleware in the same store as the slice
   */
  startListening: ListenerMiddlewareInstance["startListening"],
) => {
  type State = StateWithApiFor<Endpoints, Name>;

  const startApiListening = startListening.withTypes<
    State,
    ThunkDispatch<State, unknown, UnknownAction>
  >();

  /**
   * makes a request, keeping its status in the store while it runs and after
   * it settles. Never throws: a failure is returned as a rejected result
   */
  const apiRequestThunk =
    <Result>(
      request: ApiRequestFor<Endpoints>,
      /**
       * makes the request, puts anything to keep into the store, and returns
       * the result - throws if the request fails
       */
      requestThunk: ApiThunkFor<Endpoints, Name, Promise<Result>>,
    ): ApiThunkFor<Endpoints, Name, Promise<ApiResult<Result>>> =>
    async (dispatch) => {
      dispatch(requestStarted(request));
      try {
        const data = await dispatch(requestThunk);
        dispatch(requestFulfilled(request));
        return { type: "fulfilled", data };
      } catch (e) {
        const errors = createSerialisableErrors(
          new Error(`api ${request.method} to ${request.endpoint} failed`, {
            cause: e,
          }),
        );
        dispatch(requestRejected({ request, errors }));
        return { type: "rejected", errors };
      }
    };

  /**
   * settles once the request is no longer pending
   */
  const requestSettled = (request: ApiRequestFor<Endpoints>) =>
    new Promise<void>((resolve) => {
      startApiListening({
        predicate: (_action, state) =>
          selectRequestStatus(state, request)?.type !== "pending",
        effect(_action, { unsubscribe }) {
          unsubscribe();
          resolve();
        },
      });
    });

  const settledResult = <E extends EndpointName<Endpoints>>(
    state: State,
    endpoint: E,
    args: Endpoints[E]["args"],
  ): ApiResult<Endpoints[E]["data"]> => {
    const requestStatus = selectRequestStatus(
      state,
      getRequest<Endpoints, E>(endpoint, args),
    );
    if (requestStatus?.type === "rejected") {
      return { type: "rejected", errors: requestStatus.errors };
    }
    const maybeData = selectApiData(state, { endpoint, args });
    if (import.meta.env.DEV && maybeData === undefined) {
      throw new Error(
        `request to ${endpoint} was fulfilled but its result is not in the store`,
      );
    }
    return { type: "fulfilled", data: maybeData! };
  };

  const loadAndKeepThunk =
    <E extends EndpointName<Endpoints>>(
      endpoint: E,
      args: Endpoints[E]["args"],
    ): ApiThunkFor<Endpoints, Name, Promise<Endpoints[E]["data"]>> =>
    async (dispatch) => {
      const definition = endpointDefinitions[endpoint];
      const data = await definition.load(args);
      dispatch(
        dataLoaded({
          endpoint,
          args: definition.keepUnder?.(data, args) ?? args,
          data,
        } as ApiDataFor<Endpoints>),
      );
      return data;
    };

  /**
   * makes the request, once per session unless forced or the last try failed.
   * If the same request is already in flight, waits for that one rather than
   * making another
   */
  const makeRequestThunk =
    <E extends EndpointName<Endpoints>>(
      endpoint: E,
      args: Endpoints[E]["args"],
      { forceNewRequest = false }: RequestOptions = emptyObject,
    ): ApiThunkFor<Endpoints, Name, Promise<ApiResult<Endpoints[E]["data"]>>> =>
    async (dispatch, getState) => {
      const request = getRequest<Endpoints, E>(endpoint, args);
      const requestStatus = selectRequestStatus(getState(), request);

      if (requestStatus?.type === "pending") {
        await requestSettled(request);
        return settledResult(getState(), endpoint, args);
      }
      if (requestStatus?.type === "fulfilled" && !forceNewRequest) {
        return settledResult(getState(), endpoint, args);
      }

      return dispatch(
        apiRequestThunk(
          request,
          endpointDefinitions[endpoint].fallbackToPreviousOnFailure ?
            () =>
              makeRequestButFallbackToCache(
                () => dispatch(loadAndKeepThunk(endpoint, args)),
                selectApiData(getState(), { endpoint, args }),
              )
          : loadAndKeepThunk(endpoint, args),
        ),
      );
    };

  return { apiRequestThunk, makeRequestThunk };
};

export type MakeRequestThunkFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = ReturnType<typeof createRequestThunks<Endpoints, Name>>["makeRequestThunk"];
