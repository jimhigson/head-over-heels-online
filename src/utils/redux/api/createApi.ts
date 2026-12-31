import type {
  ActionReducerMapBuilder,
  ThunkDispatch,
  UnknownAction,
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
  ApiEndpointsDefinition,
  ApiStateFor,
  EndpointDefinitionsFor,
  EndpointName,
  EndpointsOf,
  PostableEndpointName,
  PostBody,
  PostError,
  PostResult,
  StateWithApiFor,
} from "./types";

export type CreateApiOptions<
  Definitions extends AnyEndpointDefinitions,
  Name extends string,
  ExtraState extends object,
> = {
  /**
   * where the slice goes in the store, and the start of the names of its
   * hooks, selectors and functions. Each api in a store needs its own
   */
  name: Name;
  /**
   * each endpoint, by name. The names also name its hook, selector and
   * functions, after the api's name, so needn't repeat it
   */
  endpoints: Definitions & EndpointDefinitionsFor<EndpointsOf<Definitions>>;
  /**
   * the initial values of any other state to keep in the slice, beside what the
   * endpoints answered. Changed only by `extraReducers`
   */
  initialExtraState?: ExtraState;
  /**
   * how the slice reacts to actions that aren't its own, if it does
   */
  extraReducers?: (
    builder: ActionReducerMapBuilder<
      ApiStateFor<EndpointsOf<Definitions>> & ExtraState
    >,
  ) => void;
};

const capitalise = <Text extends string>(text: Text) =>
  `${text.charAt(0).toUpperCase()}${text.slice(1)}` as Capitalize<Text>;

/**
 * a store with the api's slice, or anything else that can dispatch to it
 */
type ApiDispatcher<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = {
  dispatch: ThunkDispatch<
    StateWithApiFor<Endpoints, Name>,
    unknown,
    UnknownAction
  >;
};

/**
 * a hook for each endpoint, eg `useUsersNameRequest` for the `name`
 * endpoint of the `users` api
 */
type EndpointHooks<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = {
  [
    E in EndpointName<Endpoints> as HookName<`${Name}${Capitalize<E>}Request`>
  ]: UseRequest<
    Endpoints[E]["args"],
    Endpoints[E]["data"],
    Endpoints[E]["error"]
  >;
};

/**
 * a function for each endpoint that loads what it answers into the store, eg
 * `loadUsersName` for the `name` endpoint of the `users` api. They never throw:
 * the result says if the request failed
 */
type EndpointLoaders<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = {
  [E in EndpointName<Endpoints> as `load${Capitalize<Name>}${Capitalize<E>}`]: (
    ...params: undefined extends Endpoints[E]["args"] ?
      [args?: Endpoints[E]["args"], requestOptions?: RequestOptions]
    : [args: Endpoints[E]["args"], requestOptions?: RequestOptions]
  ) => Promise<ApiResult<Endpoints[E]["data"], Endpoints[E]["error"]>>;
};

/**
 * a function for each endpoint that forgets what it answered for some args, eg
 * `forgetUsersName` for the `name` endpoint of the `users` api. It is loaded
 * again when next asked for
 */
type EndpointForgetters<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = {
  [
    E in EndpointName<Endpoints> as `forget${Capitalize<Name>}${Capitalize<E>}`
  ]: (
    ...params: undefined extends Endpoints[E]["args"] ?
      [args?: Endpoints[E]["args"]]
    : [args: Endpoints[E]["args"]]
  ) => void;
};

/**
 * a selector for each endpoint, of what it answered for some args, or undefined
 * if it hasn't yet. Eg `selectUsersName` for the `name` endpoint of the `users`
 * api
 */
type EndpointSelectors<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = {
  [
    E in EndpointName<Endpoints> as `select${Capitalize<Name>}${Capitalize<E>}`
  ]: (
    state: StateWithApiFor<Endpoints, Name>,
    ...params: undefined extends Endpoints[E]["args"] ?
      [args?: Endpoints[E]["args"]]
    : [args: Endpoints[E]["args"]]
  ) => Endpoints[E]["data"] | undefined;
};

/**
 * a function for each endpoint that can be posted to, eg `postScoresBest` for the
 * `best` endpoint of the `scores` api. They never throw: the result says if the
 * post failed
 */
type EndpointPosters<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = {
  [
    E in PostableEndpointName<Endpoints> as `post${Capitalize<Name>}${Capitalize<E>}`
  ]: (
    args: Endpoints[E]["args"],
    body: PostBody<Endpoints, E>,
  ) => Promise<ApiResult<PostResult<Endpoints, E>, PostError<Endpoints, E>>>;
};

/**
 * everything needed to load from, and save to, a set of endpoints, keeping
 * what they answer in a store: a slice to add to the store, a hook and a
 * selector for each endpoint, and `bindToStore`, for functions to use outside
 * components
 */
export const createApi = <
  Definitions extends AnyEndpointDefinitions,
  Name extends string,
  ExtraState extends object = object,
>({
  name,
  endpoints,
  initialExtraState,
  extraReducers,
}: CreateApiOptions<Definitions, Name, ExtraState>) => {
  type Endpoints = EndpointsOf<Definitions>;

  const {
    slice,
    keyOf,
    selectApiData,
    selectRequestStatus,
    keepInExternalCache,
    removeFromExternalCache,
  } = createApiSlice<Endpoints, Name, ExtraState>(
    name,
    endpoints,
    initialExtraState,
    extraReducers,
  );
  const { forgetThunk, makePostThunk, makeRequestThunk } = createRequestThunks<
    Endpoints,
    Name
  >(
    name,
    slice.actions,
    keyOf,
    selectRequestStatus,
    selectApiData,
    keepInExternalCache,
    removeFromExternalCache,
    endpoints,
  );

  const generated: Record<string, unknown> = {};
  for (const endpoint of keys(endpoints) as Array<EndpointName<Endpoints>>) {
    // eg UsersName, for the name endpoint of the users api
    const capitalisedName = `${capitalise(name)}${capitalise(endpoint)}`;
    generated[hookName(`${name}${capitalise(endpoint)}Request`)] =
      createUseRequest<Endpoints, Name, typeof endpoint>(
        selectRequestStatus,
        selectApiData,
        makeRequestThunk,
        endpoint,
      );
    generated[`select${capitalisedName}`] = (
      state: StateWithApiFor<Endpoints, Name>,
      args: Endpoints[typeof endpoint]["args"],
    ) => selectApiData(state, { endpoint, args });
  }

  /**
   * functions to load and forget what each endpoint answers, and to post to each
   * that can be posted to, which all use this store. The store has to have the
   * api's slice
   */
  const bindToStore = ({ dispatch }: ApiDispatcher<Endpoints, Name>) => {
    const bound: Record<string, unknown> = {};
    for (const endpoint of keys(endpoints) as Array<EndpointName<Endpoints>>) {
      const capitalisedName = `${capitalise(name)}${capitalise(endpoint)}`;
      bound[`load${capitalisedName}`] = (
        args: Endpoints[typeof endpoint]["args"],
        requestOptions?: RequestOptions,
      ) => dispatch(makeRequestThunk(endpoint, args, requestOptions));
      bound[`forget${capitalisedName}`] = (
        args: Endpoints[typeof endpoint]["args"],
      ) => dispatch(forgetThunk(endpoint, args));
      if (endpoints[endpoint].post !== undefined) {
        bound[`post${capitalisedName}`] = (
          args: Endpoints[typeof endpoint]["args"],
          body: PostBody<Endpoints, typeof endpoint>,
        ) =>
          dispatch(
            makePostThunk(
              endpoint as PostableEndpointName<Endpoints>,
              args,
              body,
            ),
          );
      }
    }
    return bound as EndpointForgetters<Endpoints, Name> &
      EndpointLoaders<Endpoints, Name> &
      EndpointPosters<Endpoints, Name>;
  };

  return {
    slice,
    endpoints: endpoints as EndpointDefinitionsFor<Endpoints>,
    selectApiData,
    selectRequestStatus,
    bindToStore,
    ...(generated as EndpointHooks<Endpoints, Name> &
      EndpointSelectors<Endpoints, Name>),
  };
};
