import {
  type ActionReducerMapBuilder,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { emptyObject } from "../../empty";
import { valuesIter } from "../../entries";
import type { SerialisableError } from "../createSerialisableErrors";
import type {
  ApiArgs,
  ApiDataFor,
  ApiEndpointsDefinition,
  ApiRequestFor,
  ApiStateFor,
  EndpointDefinitionsFor,
  EndpointName,
  EntriesByArgs,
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

const setRequestStatus = (
  { requests }: LooseApiState,
  {
    endpoint,
    args,
    method,
  }: { endpoint: string; args: ApiArgs; method: RequestMethod },
  requestStatus: RequestStatus,
) => {
  ((requests[endpoint] ??= {})[argsKey(args)] ??= {})[method] = requestStatus;
};

const isAnyRequestPending = (requestStatuses: RequestStatuses | undefined) =>
  requestStatuses !== undefined &&
  valuesIter(requestStatuses).some(
    (requestStatus) => requestStatus?.type === "pending",
  );

const isAnyRequestPendingIn = (
  requestStatusesByArgs: EntriesByArgs<RequestStatuses> | undefined,
) =>
  requestStatusesByArgs !== undefined &&
  valuesIter(requestStatusesByArgs).some(isAnyRequestPending);

/**
 * is any request to an api pending, given the state of its slice
 */
export const isAnyApiRequestPending = ({
  requests,
}: Pick<LooseApiState, "requests">) =>
  valuesIter(requests).some(isAnyRequestPendingIn);

/**
 * a slice keeping what an api's endpoints answered, and how each request to
 * them went
 */
export const createApiSlice = <
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
>(
  name: Name,
  endpointDefinitions: EndpointDefinitionsFor<Endpoints>,
  /**
   * how the slice reacts to other slices' actions
   */
  extraReducers: (
    builder: ActionReducerMapBuilder<ApiStateFor<Endpoints>>,
  ) => void,
) => {
  const initialState: ApiStateFor<Endpoints> = { cache: {}, requests: {} };

  const slice = createSlice({
    name,
    initialState,
    reducers: {
      requestStarted(
        state,
        { payload: request }: PayloadAction<ApiRequestFor<Endpoints>>,
      ) {
        setRequestStatus(state as LooseApiState, request, { type: "pending" });
      },
      requestFulfilled(
        state,
        { payload: request }: PayloadAction<ApiRequestFor<Endpoints>>,
      ) {
        setRequestStatus(state as LooseApiState, request, {
          type: "fulfilled",
        });
      },
      requestRejected(
        state,
        {
          payload: { request, errors },
        }: PayloadAction<{
          request: ApiRequestFor<Endpoints>;
          errors: SerialisableError[];
        }>,
      ) {
        setRequestStatus(state as LooseApiState, request, {
          type: "rejected",
          errors,
        });
      },
      /**
       * keeps what an endpoint answered, replacing any earlier answer for the
       * same args. Doesn't change any request's status
       */
      dataLoaded(
        state,
        {
          payload: { endpoint, args, data },
        }: PayloadAction<ApiDataFor<Endpoints>>,
      ) {
        ((state as LooseApiState).cache[endpoint] ??= {})[argsKey(args)] = data;
      },
    },
    extraReducers,
    selectors: {
      selectIsAnyRequestPendingAt(
        { requests }: ApiStateFor<Endpoints>,
        endpoint: EndpointName<Endpoints>,
      ) {
        return isAnyRequestPendingIn(requests[endpoint]);
      },
      selectRequestStatus(
        { requests }: ApiStateFor<Endpoints>,
        { endpoint, args, method }: ApiRequestFor<Endpoints>,
      ): RequestStatus | undefined {
        return requests[endpoint]?.[argsKey(args)]?.[method];
      },
    },
  });

  // not one of the slice's selectors, since those can't be generic per call:
  /**
   * what an endpoint answered when asked with these args, if it has
   */
  const selectApiData = <E extends EndpointName<Endpoints>>(
    state: StateWithApiFor<Endpoints, Name>,
    { endpoint, args }: { endpoint: E; args: Endpoints[E]["args"] },
  ): Endpoints[E]["data"] | undefined => {
    const kept: EntriesByArgs<Endpoints[E]["data"]> =
      state[name].cache[endpoint] ?? emptyObject;
    const key = argsKey(args);
    // not by the value, since null can be an answer:
    return key in kept ?
        kept[key]
      : endpointDefinitions[endpoint].findKept?.(valuesIter(kept), args);
  };

  return { slice, selectApiData };
};

type CreatedApiSliceFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = ReturnType<typeof createApiSlice<Endpoints, Name>>;

export type ApiSliceFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = CreatedApiSliceFor<Endpoints, Name>["slice"];

export type SelectApiDataFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = CreatedApiSliceFor<Endpoints, Name>["selectApiData"];
