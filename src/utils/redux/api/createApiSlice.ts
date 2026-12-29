import {
  type ActionReducerMapBuilder,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { shallowEqual } from "react-redux";

import { emptyObject } from "../../empty";
import type {
  ApiAddressFor,
  ApiArgs,
  ApiCacheFor,
  ApiDataFor,
  ApiEndpointsDefinition,
  ApiRequestFor,
  ApiStateFor,
  EndpointDefinitionsFor,
  EndpointName,
  EntriesByArgs,
  LoadOptions,
  RequestMethod,
  RequestStatus,
  RequestStatuses,
  StateWithApiFor,
} from "./types";

/**
 * the slice's state, typed loosely for writing: while the endpoints are
 * generic, an address's args and data can't be correlated with its endpoint
 */
type LooseApiState = {
  cache: Partial<Record<string, EntriesByArgs<unknown>>>;
  requests: Partial<Record<string, EntriesByArgs<RequestStatuses>>>;
};

/**
 * the same key for equal args, whatever order their properties were set in
 */
const argsKey = (args: ApiArgs = emptyObject): string =>
  // an array replacer sets the order properties are written in:
  JSON.stringify(args, Object.keys(args).sort());

export type InProgressOptions = {
  /**
   * leave out background requests, which nobody is waiting for
   */
  ignoreBackground?: boolean;
};

const isInProgress = (
  requestStatus: RequestStatus | undefined,
  { ignoreBackground = false }: InProgressOptions,
): boolean =>
  requestStatus?.type === "pending" &&
  !(ignoreBackground && requestStatus.background);

const isAnyRequestInProgressIn = (
  requestStatusesByArgs: EntriesByArgs<RequestStatuses>,
  options: InProgressOptions,
): boolean => {
  for (const key in requestStatusesByArgs) {
    const requestStatuses = requestStatusesByArgs[key];
    if (
      isInProgress(requestStatuses?.get, options) ||
      isInProgress(requestStatuses?.post, options)
    ) {
      return true;
    }
  }
  return false;
};

/**
 * the name of every api that has been created, whichever store it is for
 */
const apiNames: string[] = [];

/**
 * is there a request in progress to any of the apis in the store
 */
export const selectIsAnyApiRequestInProgress = (
  state: object,
  options: InProgressOptions = emptyObject,
): boolean => {
  for (let i = 0; i < apiNames.length; i++) {
    const maybeApiState = (state as Partial<Record<string, LooseApiState>>)[
      apiNames[i]
    ];
    if (maybeApiState === undefined) {
      // an api that isn't in this store
      continue;
    }
    const { requests } = maybeApiState;
    for (const endpoint in requests) {
      if (
        isAnyRequestInProgressIn(requests[endpoint] ?? emptyObject, options)
      ) {
        return true;
      }
    }
  }
  return false;
};

/**
 * a slice keeping what an api's endpoints answered, and how each request to
 * them went
 */
export const createApiSlice = <
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
  ExtraState extends object = object,
>(
  name: Name,
  endpointDefinitions: EndpointDefinitionsFor<Endpoints>,
  /**
   * the initial values of any other state kept in the slice
   */
  initialExtraState?: ExtraState,
  /**
   * how the slice reacts to other slices' actions, if it does
   */
  extraReducers?: (
    builder: ActionReducerMapBuilder<ApiStateFor<Endpoints> & ExtraState>,
  ) => void,
) => {
  apiNames.push(name);

  /**
   * the key that what an endpoint is asked with these args is kept under
   */
  const keyOf = (endpoint: EndpointName<Endpoints>, args: ApiArgs): string =>
    endpointDefinitions[endpoint].cacheKey?.(args) ?? argsKey(args);

  const setRequestStatus = (
    state: ApiStateFor<Endpoints>,
    {
      endpoint,
      args,
      method,
    }: {
      endpoint: EndpointName<Endpoints>;
      args: ApiArgs;
      method: RequestMethod;
    },
    requestStatus: RequestStatus,
  ) => {
    const { requests } = state as LooseApiState;
    ((requests[endpoint] ??= {})[keyOf(endpoint, args)] ??= {})[method] = {
      ...requestStatus,
      args,
    };
  };

  const keepAnswer = (
    state: ApiStateFor<Endpoints>,
    { endpoint, args, data }: ApiDataFor<Endpoints>,
  ) => {
    const { cache } = state as LooseApiState;
    (cache[endpoint] ??= {})[keyOf(endpoint, args)] = data;
  };

  const initialState = {
    ...initialExtraState,
    cache: {},
    requests: {},
  } as ApiStateFor<Endpoints> & ExtraState;

  const slice = createSlice({
    name,
    initialState,
    reducers: {
      requestStarted(
        state,
        {
          payload: { background = false, ...request },
        }: PayloadAction<ApiRequestFor<Endpoints> & Partial<LoadOptions>>,
      ) {
        setRequestStatus(state as ApiStateFor<Endpoints>, request, {
          type: "pending",
          background,
        });
      },
      /**
       * keeps what a request wrote to the cache, along with the request's status
       */
      requestFulfilled(
        state,
        {
          payload: { written, ...request },
        }: PayloadAction<
          ApiRequestFor<Endpoints> & {
            written: Array<ApiDataFor<Endpoints>>;
          }
        >,
      ) {
        for (const answer of written) {
          keepAnswer(state as ApiStateFor<Endpoints>, answer);
        }
        setRequestStatus(state as ApiStateFor<Endpoints>, request, {
          type: "fulfilled",
        });
      },
      requestRejected(
        state,
        {
          payload: { request, error },
        }: PayloadAction<{
          request: ApiRequestFor<Endpoints>;
          error: unknown;
        }>,
      ) {
        setRequestStatus(state as ApiStateFor<Endpoints>, request, {
          type: "rejected",
          error,
        });
      },
      /**
       * keeps what an endpoint answered, replacing any earlier answer for the
       * same args. Doesn't change any request's status
       */
      dataLoaded(
        state,
        { payload: answer }: PayloadAction<ApiDataFor<Endpoints>>,
      ) {
        keepAnswer(state as ApiStateFor<Endpoints>, answer);
      },
      /**
       * removes what is kept at an address, and the status of its requests
       */
      dataForgotten(
        state,
        {
          payload: { endpoint, args },
        }: PayloadAction<ApiAddressFor<Endpoints>>,
      ) {
        const { cache, requests } = state as LooseApiState;
        const key = keyOf(endpoint, args);
        delete cache[endpoint]?.[key];
        delete requests[endpoint]?.[key];
      },
    },
    extraReducers,
    selectors: {
      selectIsAnyRequestInProgressAt(
        { requests }: ApiStateFor<Endpoints>,
        options: InProgressOptions & {
          endpoint: EndpointName<Endpoints>;
          method: RequestMethod;
        },
      ) {
        const requestStatusesByArgs: EntriesByArgs<RequestStatuses> =
          requests[options.endpoint] ?? emptyObject;
        for (const key in requestStatusesByArgs) {
          if (
            isInProgress(requestStatusesByArgs[key]?.[options.method], options)
          ) {
            return true;
          }
        }
        return false;
      },
    },
  });

  const externalCache: ApiCacheFor<Endpoints> = {};

  const keepInExternalCache = <E extends EndpointName<Endpoints>>(
    endpoint: E,
    args: Endpoints[E]["args"],
    data: Endpoints[E]["data"],
  ) => {
    const kept: EntriesByArgs<Endpoints[E]["data"]> = (externalCache[
      endpoint
    ] ??= {});
    kept[keyOf(endpoint, args)] = data;
  };

  const removeFromExternalCache = <E extends EndpointName<Endpoints>>(
    endpoint: E,
    args: Endpoints[E]["args"],
  ) => {
    delete externalCache[endpoint]?.[keyOf(endpoint, args)];
  };

  // not one of the slice's selectors, since those can't be generic per call:
  /**
   * what an endpoint answered when asked with these args, if it has - whether
   * it is kept in the store or outside it. An endpoint with its own `cacheKey`
   * can give its answer to earlier args with the same key
   */
  const selectApiData = <E extends EndpointName<Endpoints>>(
    state: StateWithApiFor<Endpoints, Name>,
    { endpoint, args }: { endpoint: E; args: Endpoints[E]["args"] },
  ): Endpoints[E]["data"] | undefined => {
    const definition = endpointDefinitions[endpoint];
    const cache = definition.externalCache ? externalCache : state[name].cache;
    const kept: EntriesByArgs<Endpoints[E]["data"]> =
      cache[endpoint] ?? emptyObject;
    const key = keyOf(endpoint, args);
    // not by the value, since null can be an answer:
    return key in kept ? kept[key] : definition.lookupInCache?.(kept, args);
  };

  /**
   * how the request went, or undefined if it hasn't been made with these args,
   * or a request with other args has since taken its place
   */
  const selectRequestStatus = (
    state: StateWithApiFor<Endpoints, Name>,
    { endpoint, args, method }: ApiRequestFor<Endpoints>,
  ): RequestStatus | undefined => {
    const maybeRequestStatus =
      state[name].requests[endpoint]?.[keyOf(endpoint, args)]?.[method];
    return (
        maybeRequestStatus !== undefined &&
          endpointDefinitions[endpoint].cacheKey !== undefined &&
          !shallowEqual(maybeRequestStatus.args, args)
      ) ?
        undefined
      : maybeRequestStatus;
  };

  return {
    slice,
    keyOf,
    selectApiData,
    selectRequestStatus,
    keepInExternalCache,
    removeFromExternalCache,
  };
};

type CreatedApiSliceFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = ReturnType<typeof createApiSlice<Endpoints, Name>>;

/**
 * the actions of an api's slice, which are the same whatever extra state it has
 */
export type ApiActionsFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = CreatedApiSliceFor<Endpoints, Name>["slice"]["actions"];

export type SelectRequestStatusFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = CreatedApiSliceFor<Endpoints, Name>["selectRequestStatus"];

export type SelectApiDataFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = CreatedApiSliceFor<Endpoints, Name>["selectApiData"];

export type KeepInExternalCacheFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = CreatedApiSliceFor<Endpoints, Name>["keepInExternalCache"];

export type KeyOfFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = CreatedApiSliceFor<Endpoints, Name>["keyOf"];

export type RemoveFromExternalCacheFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = CreatedApiSliceFor<Endpoints, Name>["removeFromExternalCache"];
