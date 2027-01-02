import type { OverrideProperties } from "type-fest";

import { emptyObject } from "../../empty";
import { keys } from "../../entries";
import {
  createSerialisableErrors,
  type SerialisableError,
} from "../createSerialisableErrors";
import {
  type ApiActionsFor,
  argsKey,
  type KeepInExternalCacheFor,
  type SelectApiDataFor,
  type SelectRequestStatusFor,
} from "./createApiSlice";
import { logRequestTiming } from "./logRequestTiming";
import { makeRequestButFallbackToCache } from "./makeRequestButFallbackToCache";
import type {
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
 * what a request gave, and what to keep in the store
 */
type RequestOutcome<Endpoints extends ApiEndpointsDefinition, Result> = {
  result: Result;
  written: Array<ApiDataFor<Endpoints>>;
};

/**
 * the results of requests that haven't settled yet
 */
type InFlightResults<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints>]?: EntriesByArgs<
    Promise<ApiResult<Endpoints[E]["data"], Endpoints[E]["error"]>>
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
  }: ApiActionsFor<Endpoints, Name>,
  selectRequestStatus: SelectRequestStatusFor<Endpoints, Name>,
  selectApiData: SelectApiDataFor<Endpoints, Name>,
  keepInExternalCache: KeepInExternalCacheFor<Endpoints, Name>,
  endpointDefinitions: EndpointDefinitionsFor<Endpoints>,
) => {
  const withTimingLogged = <Result>(
    { method, endpoint, args }: ApiRequestFor<Endpoints>,
    makeRequest: () => Promise<Result>,
  ): Promise<Result> =>
    import.meta.env.VITE_TIME_API_CALLS ?
      logRequestTiming(
        `${method} ${name}.${endpoint} ${argsKey(args)}`,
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
   * everything to keep of an endpoint's data. Any for external caches is put
   * there, and the rest is for the store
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
      if (endpointDefinitions[endpoint].externalCache) {
        keepInExternalCache(endpoint, args, data);
      } else {
        written.push({ endpoint, args, data } as ApiDataFor<Endpoints>);
      }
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

  const inFlightResults: InFlightResults<Endpoints> = {};

  /**
   * makes a request, keeping its status in the store while it runs and after
   * it settles. Never throws: a failure is returned as a rejected result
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
    ): ApiThunkFor<Endpoints, Name, Promise<ApiResult<Result, Failure>>> =>
    async (dispatch) => {
      dispatch(requestStarted({ ...request, background }));
      try {
        const { result, written } = await makeRequest();
        dispatch(requestFulfilled({ ...request, written }));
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
        dispatch(requestRejected({ request, error }));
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
      const key = argsKey(args);
      const requestStatus = selectRequestStatus(getState(), request);

      if (requestStatus?.type === "pending") {
        if (requestStatus.background && !background) {
          // somebody is waiting for it now:
          dispatch(requestStarted(request));
        }
        const maybeInFlightResult = inFlightResults[endpoint]?.[key];
        if (import.meta.env.DEV && maybeInFlightResult === undefined) {
          throw new Error(
            `request to ${endpoint} is pending but not in flight`,
          );
        }
        return maybeInFlightResult!;
      }
      if (requestStatus?.type === "fulfilled" && !forceNewRequest) {
        return keptResult(getState(), endpoint, args);
      }

      const definition = endpointDefinitions[endpoint];
      const maybePrevious =
        definition.fallbackToPreviousOnFailure ?
          selectApiData(getState(), { endpoint, args })
        : undefined;
      const resultPromise = dispatch(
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
        ),
      );
      const inFlightResultsByArgs: EntriesByArgs<
        Promise<ApiResult<Endpoints[E]["data"], Endpoints[E]["error"]>>
      > = (inFlightResults[endpoint] ??= {});
      inFlightResultsByArgs[key] = resultPromise;
      const result = await resultPromise;
      // the same request could have been made again as soon as this one settled:
      if (inFlightResultsByArgs[key] === resultPromise) {
        delete inFlightResultsByArgs[key];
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

  return { makePostThunk, makeRequestThunk };
};

export type MakeRequestThunkFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = ReturnType<typeof createRequestThunks<Endpoints, Name>>["makeRequestThunk"];
