import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import type { DistributedOmit } from "type-fest";

import type { SerialisableError } from "../createSerialisableErrors";

/**
 * what an endpoint is asked with. Every property present counts, so pass only
 * the endpoint's own fields; their order doesn't matter. Asking with nothing
 * is asking with `{}`
 */
export type ApiArgs = object | string | undefined;

/**
 * for each endpoint of an api: what it is asked with, and what it answers
 */
export type ApiEndpointsDefinition = Record<
  string,
  { args: ApiArgs; data: unknown }
>;

export type EndpointName<Endpoints extends ApiEndpointsDefinition> =
  keyof Endpoints & string;

/**
 * how to load one kind of thing from an api, and how to keep it
 */
export type EndpointDefinition<Args, Data> = {
  /**
   * loads the data - throws if it can't be loaded
   */
  load(args: Args): Promise<Data>;
  /**
   * the args to keep the data under, if not the ones it was asked for with
   */
  keepUnder?(data: Data, args: Args): Args;
  /**
   * finds the data for args that nothing is kept under, in everything the
   * endpoint has kept
   */
  findKept?(kept: Iterable<Data>, args: Args): Data | undefined;
  /**
   * keep the data between sessions
   */
  persist?: boolean;
  /**
   * if a request fails (eg offline), give the previous result for the same
   * args instead, if there is one. The failure is not reported
   */
  fallbackToPreviousOnFailure?: boolean;
};

export type EndpointDefinitionsFor<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints>]: EndpointDefinition<
    Endpoints[E]["args"],
    Endpoints[E]["data"]
  >;
};

/**
 * definitions of any endpoints, whatever they load
 */
export type AnyEndpointDefinitions = Record<
  string,
  { load(args: never): Promise<unknown> }
>;

/**
 * what each endpoint is asked with and answers, from how it loads
 */
export type EndpointsOf<Definitions extends AnyEndpointDefinitions> = {
  [E in keyof Definitions & string]: {
    args: Extract<Parameters<Definitions[E]["load"]>[0], ApiArgs>;
    data: Awaited<ReturnType<Definitions[E]["load"]>>;
  };
};

/**
 * what an endpoint answered, and what it was asked with
 */
export type ApiDataFor<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints>]: {
    endpoint: E;
    args: Endpoints[E]["args"];
    data: Endpoints[E]["data"];
  };
}[EndpointName<Endpoints>];

/**
 * an endpoint, and what it is asked with - which says where in the store
 * its answer is kept
 */
export type ApiAddressFor<Endpoints extends ApiEndpointsDefinition> =
  DistributedOmit<ApiDataFor<Endpoints>, "data">;

export type RequestMethod = "get" | "post";

/**
 * a request to an endpoint, made at most once at a time
 */
export type ApiRequestFor<Endpoints extends ApiEndpointsDefinition> =
  ApiAddressFor<Endpoints> & { method: RequestMethod };

export type RequestStatus =
  | { errors: SerialisableError[]; type: "rejected" }
  | { type: "fulfilled" }
  | { type: "pending" };

/**
 * the status of each method requested from one address
 */
export type RequestStatuses = Partial<Record<RequestMethod, RequestStatus>>;

/**
 * an endpoint's entries, one for each args it was asked with
 */
export type EntriesByArgs<Entry> = Partial<Record<string, Entry>>;

/**
 * everything the api has answered
 */
export type ApiCacheFor<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints>]?: EntriesByArgs<Endpoints[E]["data"]>;
};

/**
 * how each request went, kept at the same place as its answer is in the cache
 */
type ApiRequestsFor<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints>]?: EntriesByArgs<RequestStatuses>;
};

export type ApiStateFor<Endpoints extends ApiEndpointsDefinition> = {
  cache: ApiCacheFor<Endpoints>;
  requests: ApiRequestsFor<Endpoints>;
};

/**
 * the state of any store with the api's slice in it, at its own name
 */
export type StateWithApiFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
> = { [N in Name]: ApiStateFor<Endpoints> };

/**
 * a thunk needing only the api's slice, so it can be dispatched to any store
 * that has it
 */
export type ApiThunkFor<
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
  ReturnType = void,
> = ThunkAction<
  ReturnType,
  StateWithApiFor<Endpoints, Name>,
  unknown,
  UnknownAction
>;
