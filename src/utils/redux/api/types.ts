import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import type { DistributedOmit } from "type-fest";

import type { SerialisableError } from "../createSerialisableErrors";

/**
 * what an endpoint is asked with. Every property present counts, so pass only
 * the endpoint's own fields; their order doesn't matter. Asking with nothing
 * is asking with `{}`
 */
export type ApiArgs = object | undefined;

/**
 * for each endpoint of an api: what it is asked with, and what it answers
 */
export type ApiEndpointsDefinition = Record<
  string,
  {
    args: ApiArgs;
    data: unknown;
    /**
     * what a failed request for the data gives
     */
    error: unknown;
    /**
     * set to true iff the data is something a store can't hold, ie non-json, non-serialisable
     */
    externalCache?: true;
    /**
     * what is sent when posting to the endpoint, what it answers, and what a
     * failed post gives
     */
    post?: { body: unknown; error: unknown; result: unknown };
  }
>;

export type EndpointName<Endpoints extends ApiEndpointsDefinition> =
  keyof Endpoints & string;

export type LoadOptions = {
  /**
   * nobody is waiting for the data, so it can be loaded at a low priority
   */
  background: boolean;
};

/**
 * the endpoints that can be posted to
 */
export type PostableEndpointName<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints>]: Endpoints[E] extends { post: object } ? E
  : never;
}[EndpointName<Endpoints>];

export type PostBody<
  Endpoints extends ApiEndpointsDefinition,
  E extends EndpointName<Endpoints>,
> = NonNullable<Endpoints[E]["post"]>["body"];

export type PostResult<
  Endpoints extends ApiEndpointsDefinition,
  E extends EndpointName<Endpoints>,
> = NonNullable<Endpoints[E]["post"]>["result"];

export type PostError<
  Endpoints extends ApiEndpointsDefinition,
  E extends EndpointName<Endpoints>,
> = NonNullable<Endpoints[E]["post"]>["error"];

/**
 * keeps some data as an endpoint's answer to these args. The endpoint is given
 * by its definition, and can be any in the same api. Doesn't count as
 * requesting it, so it is still loaded when next asked for
 */
export type WriteToCache = <Args, Data>(
  endpointDefinition: {
    load(args: Args, options: LoadOptions): Promise<Data>;
  },
  args: NoInfer<Args>,
  data: NoInfer<Data>,
) => void;

/**
 * how to post to an endpoint
 */
type PostOptions<
  Endpoints extends ApiEndpointsDefinition,
  E extends EndpointName<Endpoints>,
> = {
  /**
   * sends the body, and gives the data as it is now - throws if it can't be
   * sent, or is refused
   */
  post?(
    args: Endpoints[E]["args"],
    body: PostBody<Endpoints, E>,
  ): Promise<Endpoints[E]["data"] & PostResult<Endpoints, E>>;
  /**
   * the error to give for whatever `post` threw. Must be serialisable. If not
   * given, the error is what was thrown and its causes
   */
  postError?(thrown: unknown): PostError<Endpoints, E>;
};

/**
 * how to load one kind of thing from an api, and how to keep it
 */
export type EndpointDefinition<Args, Data, Failure> = {
  /**
   * loads the data - throws if it can't be loaded
   */
  load(args: Args, options: LoadOptions): Promise<Data>;
  /**
   * the error to give for whatever `load` threw. Must be serialisable. If not
   * given, the error is what was thrown and its causes
   */
  loadError?(thrown: unknown): Failure;
  /**
   * if a request fails (eg offline), give the previous result for the same
   * args instead, if there is one. The failure is not reported
   */
  fallbackToPreviousOnFailure?: boolean;
  /**
   * for data that isn't simply kept as the answer to the args it was asked
   * with: writes what to keep instead, here (as `this`) or at other endpoints.
   * Called with whatever was loaded, or posted, but never if that failed.
   * For the api's types to be inferred, annotate every parameter, and define an
   * endpoint using `this` as a const outside `createApi`
   */
  addToCache?(writeToCache: WriteToCache, data: Data, args: Args): void;
  /**
   * where to keep the data for these args, for args too big to be a key, or if
   * only one answer should be kept however some of them change. The data is
   * loaded again when any other arg is no longer the same (by `===`), and what
   * was kept is given until then. If not given, the key is all of the args
   */
  cacheKey?(args: Args): string;
} & (DataInStoreOptions<Args, Data> | ExternalCacheOptions);

type DataInStoreOptions<Args, Data> = {
  externalCache?: undefined;
  /**
   * finds the data for args that nothing is kept under, in everything the
   * endpoint has kept. Selectors call this, so it shouldn't allocate
   */
  lookupInCache?(kept: EntriesByArgs<Data>, args: Args): Data | undefined;
  /**
   * keep the data between sessions - all of it, or only what the function
   * returns true for, given each and everything the endpoint has kept
   */
  persist?: ((data: Data, kept: EntriesByArgs<Data>) => boolean) | true;
};

/**
 * for data that can't be serialised (eg a decoded sound). The store has only
 * the status of its requests, so selectors can't give the data
 */
type ExternalCacheOptions = {
  externalCache: true;
  lookupInCache?: undefined;
  persist?: undefined;
};

export type EndpointDefinitionsFor<Endpoints extends ApiEndpointsDefinition> = {
  [E in EndpointName<Endpoints>]: EndpointDefinition<
    Endpoints[E]["args"],
    Endpoints[E]["data"],
    Endpoints[E]["error"]
  > &
    PostOptions<Endpoints, E>;
};

/**
 * definitions of any endpoints, whatever they load
 */
export type AnyEndpointDefinitions = Record<
  string,
  {
    load(args: never, options: LoadOptions): Promise<unknown>;
    loadError?(thrown: unknown): unknown;
    addToCache?(writeToCache: WriteToCache, data: never, args: never): void;
    externalCache?: true;
    post?(args: never, body: never): Promise<unknown>;
    postError?(thrown: unknown): unknown;
  }
>;

/**
 * what each endpoint is asked with and answers, from how it loads
 */
export type EndpointsOf<Definitions extends AnyEndpointDefinitions> = {
  [E in keyof Definitions & string]: {
    args: Extract<Parameters<Definitions[E]["load"]>[0], ApiArgs>;
    data: Awaited<ReturnType<Definitions[E]["load"]>>;
    error: Definitions[E] extends (
      { loadError(thrown: unknown): infer Failure }
    ) ?
      Failure
    : SerialisableError[];
    externalCache: Definitions[E] extends { externalCache: true } ? true
    : undefined;
    post: Definitions[E] extends (
      { post(args: never, body: infer Body): Promise<infer Result> }
    ) ?
      {
        body: Body;
        error: Definitions[E] extends (
          { postError(thrown: unknown): infer Failure }
        ) ?
          Failure
        : SerialisableError[];
        result: Result;
      }
    : undefined;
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

export type RequestStatus<Failure = unknown> =
  | { background: boolean; type: "pending" }
  | { error: Failure; type: "rejected" }
  | { type: "fulfilled" };

/**
 * a request's status, and what was asked with
 */
type RequestStatusOfArgs<Args, Failure> = RequestStatus<Failure> & {
  args: Args;
};

/**
 * the status of each method requested from one address
 */
export type RequestStatuses = Partial<
  Record<RequestMethod, RequestStatusOfArgs<ApiArgs, unknown>>
>;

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
  [E in EndpointName<Endpoints>]?: EntriesByArgs<{
    get?: RequestStatusOfArgs<Endpoints[E]["args"], Endpoints[E]["error"]>;
    post?: RequestStatusOfArgs<Endpoints[E]["args"], PostError<Endpoints, E>>;
  }>;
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
