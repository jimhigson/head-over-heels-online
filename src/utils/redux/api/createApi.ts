import type {
  ActionReducerMapBuilder,
  ListenerMiddlewareInstance,
} from "@reduxjs/toolkit";

import { keys } from "../../entries";
import { type HookName, hookName } from "../../react/hookName";
import { createApiSlice } from "./createApiSlice";
import {
  type ApiResult,
  createRequestThunks,
  type RequestOptions,
} from "./createRequestThunks";
import { createUseRequest, type UseRequest } from "./createUseRequest";
import type {
  AnyEndpointDefinitions,
  ApiArgs,
  ApiEndpointsDefinition,
  ApiStateFor,
  ApiThunkFor,
  EndpointDefinitionsFor,
  EndpointName,
  EndpointsOf,
} from "./types";

export type CreateApiOptions<
  Definitions extends AnyEndpointDefinitions,
  Name extends string,
> = {
  /**
   * where the slice goes in the store. Each api in a store needs its own
   */
  name: Name;
  /**
   * each endpoint, by name. The names also name its hook and thunk
   */
  endpoints: Definitions & EndpointDefinitionsFor<EndpointsOf<Definitions>>;
  /**
   * from a listener middleware in the same store as the slice. Without that
   * middleware in the store, waiting for a request already in flight never ends
   */
  startListening: ListenerMiddlewareInstance["startListening"];
  /**
   * how the slice reacts to other slices' actions
   */
  extraReducers: (
    builder: ActionReducerMapBuilder<ApiStateFor<EndpointsOf<Definitions>>>,
  ) => void;
};

type MakeEndpointRequestThunk<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
  Args extends ApiArgs,
  Data,
> = (
  ...params: undefined extends Args ?
    [args?: Args, requestOptions?: RequestOptions]
  : [args: Args, requestOptions?: RequestOptions]
) => ApiThunkFor<Endpoints, Name, Promise<ApiResult<Data>>>;

/**
 * a hook for each endpoint, eg `useUsernameRequest` for `username`
 */
type EndpointHooks<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints> as HookName<`${E}Request`>]: UseRequest<
    Endpoints[E]["args"],
    Endpoints[E]["data"]
  >;
};

/**
 * a thunk for each endpoint, eg `makeUsernameRequestThunk` for `username`
 */
type EndpointThunks<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = {
  [
    E in EndpointName<Endpoints> as `make${Capitalize<E>}RequestThunk`
  ]: MakeEndpointRequestThunk<
    Endpoints,
    Name,
    Endpoints[E]["args"],
    Endpoints[E]["data"]
  >;
};

/**
 * everything needed to load from, and save to, a set of endpoints, keeping
 * what they answer in a store: a slice to add to the store, and a hook and a
 * thunk for each endpoint
 */
export const createApi = <
  Definitions extends AnyEndpointDefinitions,
  Name extends string,
>({
  name,
  endpoints,
  startListening,
  extraReducers,
}: CreateApiOptions<Definitions, Name>) => {
  type Endpoints = EndpointsOf<Definitions>;

  const { slice, selectApiData } = createApiSlice<Endpoints, Name>(
    name,
    endpoints,
    extraReducers,
  );
  const { apiRequestThunk, makeRequestThunk } = createRequestThunks<
    Endpoints,
    Name
  >(slice, selectApiData, endpoints, startListening);

  const hooksAndThunks: Record<string, unknown> = {};
  for (const endpoint of keys(endpoints) as Array<EndpointName<Endpoints>>) {
    const capitalisedName = `${endpoint.charAt(0).toUpperCase()}${endpoint.slice(1)}`;
    hooksAndThunks[hookName(`${endpoint}Request`)] = createUseRequest<
      Endpoints,
      Name,
      typeof endpoint
    >(slice, selectApiData, makeRequestThunk, endpoint);
    hooksAndThunks[`make${capitalisedName}RequestThunk`] = (
      args: Endpoints[typeof endpoint]["args"],
      requestOptions?: RequestOptions,
    ) => makeRequestThunk(endpoint, args, requestOptions);
  }

  return {
    slice,
    endpoints: endpoints as EndpointDefinitionsFor<Endpoints>,
    selectApiData,
    apiRequestThunk,
    ...(hooksAndThunks as EndpointHooks<Endpoints> &
      EndpointThunks<Endpoints, Name>),
  };
};
