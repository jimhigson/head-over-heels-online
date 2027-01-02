import type { OverrideProperties } from "type-fest";

import { emptyObject } from "../../empty";
import { keys } from "../../entries";
import {
  createSerialisableErrors,
  type SerialisableError,
} from "../createSerialisableErrors";
import type {
  ApiActionsFor,
  KeepInExternalCacheFor,
  KeyOfFor,
  RemoveFromExternalCacheFor,
  SelectApiDataFor,
  SelectRequestStatusFor,
} from "./createApiSlice";
import { logRequestTiming } from "./logRequestTiming";
import { makeRequestButFallbackToCache } from "./makeRequestButFallbackToCache";
import type {
  ApiAddressFor,
  ApiArgs,
  ApiDataFor,
  ApiEndpointsDefinition,
  ApiRequestFor,
  ApiThunkFor,
  EndpointDefinitionsFor,
  EndpointName,
  EntriesByArgs,
  LoadOptions,
  PostableEndpointName,
  PostBody,
  PostError,
  PostResult,
  StateWithApiFor,
} from "./types";

export type ApiResult<Result, Failure = SerialisableError[]> =
  | OverrideProperties<PromiseRejectedResult, { reason: Failure }>
  | PromiseFulfilledResult<Result>;

export type RequestOptions = {
  /**
   * make a new request even if one succeeded already this session
   */
  forceNewRequest?: boolean;
  /**
   * nobody is waiting for the result: load it at a low priority, and don't
   * count it as loading
   */
  background?: boolean;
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
 * what a request gave, and what to keep of it
 */
type RequestOutcome<Endpoints extends ApiEndpointsDefinition, Result> = {
  result: Result;
  written: Array<ApiDataFor<Endpoints>>;
};

/**
 * a request that hasn't settled yet
 */
type InFlightRequest<Data, Failure> = {
  result: Promise<ApiResult<Data, Failure>>;
  /**
   * what it is loading has been forgotten since it started, so mustn't be kept
   */
  isForgotten: boolean;
};

type InFlightRequests<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints>]?: EntriesByArgs<
    InFlightRequest<Endpoints[E]["data"], Endpoints[E]["error"]>
  >;
};

/**
 * the thunks that make requests, keeping their status in the slice
 */
export const createRequestThunks = <
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
>(
  name: Name,
  {
    requestStarted,
    requestFulfilled,
    requestRejected,
    dataForgotten,
  }: ApiActionsFor<Endpoints, Name>,
  keyOf: KeyOfFor<Endpoints, Name>,
  selectRequestStatus: SelectRequestStatusFor<Endpoints, Name>,
  selectApiData: SelectApiDataFor<Endpoints, Name>,
  keepInExternalCache: KeepInExternalCacheFor<Endpoints, Name>,
  removeFromExternalCache: RemoveFromExternalCacheFor<Endpoints, Name>,
  endpointDefinitions: EndpointDefinitionsFor<Endpoints>,
) => {
  const withTimingLogged = <Result>(
    { method, endpoint, args }: ApiRequestFor<Endpoints>,
    makeRequest: () => Promise<Result>,
  ): Promise<Result> =>
    import.meta.env.VITE_TIME_API_CALLS ?
      logRequestTiming(
        `${method} ${name}.${endpoint} ${keyOf(endpoint, args)}`,
        makeRequest,
      )
    : makeRequest();

  const endpointNameOf = (endpointDefinition: object) => {
    const maybeName = (
      keys(endpointDefinitions) as Array<EndpointName<Endpoints>>
    ).find((endpoint) => endpointDefinitions[endpoint] === endpointDefinition);
    if (import.meta.env.DEV && maybeName === undefined) {
      throw new Error(`wrote to an endpoint that isn’t in the ${name} api`);
    }
    return maybeName!;
  };

  /**
   * everything to keep of an endpoint's data
   */
  const answersToKeep = <E extends EndpointName<Endpoints>>(
    endpointAsked: E,
    argsAskedWith: Endpoints[E]["args"],
    answer: Endpoints[E]["data"],
  ): Array<ApiDataFor<Endpoints>> => {
    const written: Array<ApiDataFor<Endpoints>> = [];
    const writeAt = <WrittenTo extends EndpointName<Endpoints>>(
      endpoint: WrittenTo,
      args: Endpoints[WrittenTo]["args"],
      data: Endpoints[WrittenTo]["data"],
    ) => {
      written.push({ endpoint, args, data } as ApiDataFor<Endpoints>);
    };
    const definitionAsked = endpointDefinitions[endpointAsked];
    if (definitionAsked.addToCache === undefined) {
      writeAt(endpointAsked, argsAskedWith, answer);
    } else {
      definitionAsked.addToCache(
        (endpointDefinition, args, data) =>
          writeAt(endpointNameOf(endpointDefinition), args as ApiArgs, data),
        answer,
        argsAskedWith,
      );
    }
    return written;
  };

  /**
   * puts any data for external caches there, and gives the rest, which is for
   * the store
   */
  const keepExternalData = (
    written: Array<ApiDataFor<Endpoints>>,
  ): Array<ApiDataFor<Endpoints>> =>
    written.filter(({ endpoint, args, data }) => {
      const { externalCache = false } = endpointDefinitions[endpoint];
      if (externalCache) {
        keepInExternalCache(endpoint, args, data);
      }
      return !externalCache;
    });

  const inFlightRequests: InFlightRequests<Endpoints> = {};

  /**
   * is the store no longer waiting for this request, since the same key was
   * asked for with other args, or cleared
   */
  const isRequestSuperseded = (
    state: StateWithApiFor<Endpoints, Name>,
    request: ApiRequestFor<Endpoints>,
  ): boolean =>
    endpointDefinitions[request.endpoint].cacheKey !== undefined &&
    selectRequestStatus(state, request)?.type !== "pending";

  /**
   * makes a request, keeping its status in the store while it runs and after
   * it settles. Never throws: a failure is returned as a rejected result. If
   * superseded or forgotten meanwhile, its result is returned but not kept
   */
  const apiRequestThunk =
    <Result, Failure>(
      request: ApiRequestFor<Endpoints>,
      /**
       * makes the request - throws if it fails
       */
      makeRequest: () => Promise<RequestOutcome<Endpoints, Result>>,
      /**
       * makes the error to give, from what was thrown. If not given, the error
       * is what was thrown and its causes
       */
      toError: ((thrown: unknown) => Failure) | undefined,
      { background = false }: Partial<LoadOptions> = emptyObject,
      /**
       * has what is being requested been forgotten since the request started
       */
      isForgotten: () => boolean = () => false,
    ): ApiThunkFor<Endpoints, Name, Promise<ApiResult<Result, Failure>>> =>
    async (dispatch, getState) => {
      dispatch(requestStarted({ ...request, background }));
      try {
        const { result, written } = await makeRequest();
        if (!isForgotten() && !isRequestSuperseded(getState(), request)) {
          dispatch(
            requestFulfilled({
              ...request,
              written: keepExternalData(written),
            }),
          );
        }
        return { status: "fulfilled", value: result };
      } catch (e) {
        const error =
          toError === undefined ?
            // the endpoint's error type is this, if it doesn't make its own:
            (createSerialisableErrors(
              new Error(`api ${request.method} to ${request.endpoint} failed`, {
                cause: e,
              }),
            ) as Failure)
          : toError(e);
        if (!isForgotten() && !isRequestSuperseded(getState(), request)) {
          dispatch(requestRejected({ request, error }));
        }
        return { status: "rejected", reason: error };
      }
    };

  /**
   * the result of a request that was fulfilled earlier
   */
  const keptResult = <E extends EndpointName<Endpoints>>(
    state: StateWithApiFor<Endpoints, Name>,
    endpoint: E,
    args: Endpoints[E]["args"],
  ): ApiResult<Endpoints[E]["data"], Endpoints[E]["error"]> => {
    const maybeData = selectApiData(state, { endpoint, args });
    if (import.meta.env.DEV && maybeData === undefined) {
      throw new Error(
        `request to ${endpoint} was fulfilled but its result was not kept`,
      );
    }
    return { status: "fulfilled", value: maybeData! };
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
      {
        background = false,
        forceNewRequest = false,
      }: RequestOptions = emptyObject,
    ): ApiThunkFor<
      Endpoints,
      Name,
      Promise<ApiResult<Endpoints[E]["data"], Endpoints[E]["error"]>>
    > =>
    async (dispatch, getState) => {
      const request = getRequest<Endpoints, E>(endpoint, args);
      const key = keyOf(endpoint, args);
      const requestStatus = selectRequestStatus(getState(), request);

      if (requestStatus?.type === "pending") {
        if (requestStatus.background && !background) {
          // somebody is waiting for it now:
          dispatch(requestStarted(request));
        }
        const maybeInFlightRequest = inFlightRequests[endpoint]?.[key];
        if (import.meta.env.DEV && maybeInFlightRequest === undefined) {
          throw new Error(
            `request to ${endpoint} is pending but not in flight`,
          );
        }
        return maybeInFlightRequest!.result;
      }
      if (requestStatus?.type === "fulfilled" && !forceNewRequest) {
        return keptResult(getState(), endpoint, args);
      }

      const definition = endpointDefinitions[endpoint];
      const maybePrevious =
        definition.fallbackToPreviousOnFailure ?
          selectApiData(getState(), { endpoint, args })
        : undefined;
      const inFlightRequest: InFlightRequest<
        Endpoints[E]["data"],
        Endpoints[E]["error"]
      > = {
        isForgotten: false,
        result: dispatch(
          apiRequestThunk(
            request,
            () =>
              makeRequestButFallbackToCache(
                async (): Promise<
                  RequestOutcome<Endpoints, Endpoints[E]["data"]>
                > => {
                  const data = await withTimingLogged(request, () =>
                    definition.load(args, { background }),
                  );
                  return {
                    result: data,
                    written: answersToKeep(endpoint, args, data),
                  };
                },
                maybePrevious === undefined ? undefined : (
                  { result: maybePrevious, written: [] }
                ),
              ),
            definition.loadError,
            { background },
            () => inFlightRequest.isForgotten,
          ),
        ),
      };
      const inFlightRequestsByArgs: EntriesByArgs<
        InFlightRequest<Endpoints[E]["data"], Endpoints[E]["error"]>
      > = (inFlightRequests[endpoint] ??= {});
      inFlightRequestsByArgs[key] = inFlightRequest;
      const result = await inFlightRequest.result;
      // the same request could have been made again as soon as this one settled:
      if (inFlightRequestsByArgs[key] === inFlightRequest) {
        delete inFlightRequestsByArgs[key];
      }
      return result;
    };

  /**
   * posts to an endpoint, every time it is asked to, then keeps what it gives
   * as if it had been loaded
   */
  const makePostThunk = <E extends PostableEndpointName<Endpoints>>(
    endpoint: E,
    args: Endpoints[E]["args"],
    body: PostBody<Endpoints, E>,
  ): ApiThunkFor<
    Endpoints,
    Name,
    Promise<ApiResult<PostResult<Endpoints, E>, PostError<Endpoints, E>>>
  > => {
    const request = {
      endpoint,
      args,
      method: "post",
    } as unknown as ApiRequestFor<Endpoints>;
    const definition = endpointDefinitions[endpoint];
    return apiRequestThunk(
      request,
      async () => {
        const result = await withTimingLogged(request, () =>
          // only endpoints with a post can be given:
          definition.post!(args, body),
        );
        return { result, written: answersToKeep(endpoint, args, result) };
      },
      definition.postError,
    );
  };

  /**
   * removes what an endpoint answered to these args, and the status of its
   * requests, so it is loaded again when next asked for. If it is being loaded
   * now, what that gives isn't kept
   */
  const forgetThunk =
    <E extends EndpointName<Endpoints>>(
      endpoint: E,
      args: Endpoints[E]["args"],
    ): ApiThunkFor<Endpoints, Name> =>
    (dispatch) => {
      const maybeInFlightRequest =
        inFlightRequests[endpoint]?.[keyOf(endpoint, args)];
      if (maybeInFlightRequest !== undefined) {
        maybeInFlightRequest.isForgotten = true;
      }
      removeFromExternalCache(endpoint, args);
      dispatch(
        dataForgotten({
          endpoint,
          args,
        } as unknown as ApiAddressFor<Endpoints>),
      );
    };

  return { forgetThunk, makePostThunk, makeRequestThunk };
};

export type MakeRequestThunkFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = ReturnType<typeof createRequestThunks<Endpoints, Name>>["makeRequestThunk"];
