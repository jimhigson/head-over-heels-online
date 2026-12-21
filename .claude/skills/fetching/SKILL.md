---
name: fetching
description: How the game and editor load and save remote data (db campaigns and the campaign directory, the original campaign, the logged-in user, auth providers, usernames, the latest GitHub release) through the `campaigns`, `auth` and `github` api slices - `createApi`, endpoint definitions, the generated `useXRequest` hooks and `makeXRequestThunk` thunks, `dataLoaded`, `apiRequestThunk`, request statuses and offline persistence. Use when adding or changing anything loaded from or saved to an api, reading loading state, or touching how campaigns are loaded.
---

## The model

Everything loaded from or saved to an api lives in a slice made by `createApi`,
as `{ cache, requests }`:

* `src/utils/redux/api/` - a small generic framework. `createApi` makes a slice
  from a set of endpoint definitions, with a hook and a thunk for each endpoint.
  It imports nothing from the app: whatever belongs to one store (the slice's
  name, its listener middleware) is passed in
* `src/store/slices/campaigns/`, `auth/` and `github/` - our use of it, a slice per
  source of data:

| # | api | endpoints | in |
| --- | --- | --- | --- |
| 1 | `campaignsApi` | `campaign`, `originalCampaign`, `campaignDirectory`, `latestCampaignVersion`, `username` | game and editor |
| 2 | `authApi` | `supabaseUser`, `authProviders` | editor only |
| 3 | `githubApi` | `latestRelease` | game and editor |

How it works:

* **one place per answer**: `cache[endpoint][key]` holds what the endpoint
  answered for those args. The key is the args as json with sorted keys, so
  property order doesn't matter but **every property counts**: pass only the
  fields in the endpoint's `args` type. Asking with `undefined`
  (`supabaseUser`, `authProviders`, `latestRelease`, `originalCampaign`) is
  asking with `{}`
* **read with `selectApiData(state, { endpoint, args })`**, typed per endpoint.
  An endpoint's record doesn't exist until something is stored in it
* **stored as received**: answers are kept as the api gives them. Other views of
  them (eg a campaign decoded from its db row) come from caching selectors, not
  a second copy in the store
* **one reducer stores everything**: `dataLoaded({ endpoint, args, data })`,
  type-checked per endpoint. A thunk that learns several things dispatches it
  once for each (a save keeps the new latest version, and the saved row)
* **request statuses mirror the cache**: `requests` has the same shape, holding
  each request's `RequestStatus` (`pending` / `fulfilled` / `rejected` with
  `errors`) by method (`get` / `post`) at the same place as its answer. A
  request is addressed as `{ endpoint, args, method }`
* **requested once per session**: a result is kept for the whole session, with no
  expiry and no subscriber counting. It is requested again only when asked with
  `forceNewRequest`, or when its last attempt failed
* **one request at a time**: anything asking for a request already in flight joins
  it (waits for its status to settle) rather than starting another
* **status is per session**: `requests` is never persisted, so anything restored
  from storage has no status and is requested once per session, with the restored
  copy as the offline fallback (below)
* **`load` only loads**: it returns the data or throws. The framework stores the
  data, and keeps the request's status
* **`fallbackToPreviousOnFailure`** on an endpoint: a failed request gives the
  previous result for the same args, if there is one, as fulfilled
* **`persist`** on an endpoint: its cache is kept between sessions.
  `createApiPersistConfig` makes the redux-persist config from this, and
  `src/store/persist/persist.ts` adds the key, version and storage
* **`keepUnder` and `findKept`** on an endpoint, for data asked for by one set of
  args and kept under another (eg asked for as 'the latest', kept by version)
* `clearAllData` resets every api slice

## Campaigns

Where a campaign comes from is given by its locator (`campaignSource`):

| # | source | kept in the cache | request |
| --- | --- | --- | --- |
| 1 | `db` | its row (`CampaignRow`), at `campaign`, keyed by its locator - with its actual version, never as 'latest' | `get` at `campaign`, keyed by the locator as asked (version -1 for the latest) |
| 2 | `original` | `originalCampaign` | `get` at `originalCampaign` |
| 3 | `dataUrl` | nothing - the campaign is in its locator | none |

Decoding a campaign (the browser's gzip, then the columnar decoder) is async, so
campaign selectors give **promises**:

* `selectMaybeCampaignPromise` (`selectMaybeCampaignPromise.ts`) - the
  campaign from any source, or `undefined` if nothing it decodes from is stored.
  Each row or data url is decoded once (`campaignOfRow`, `campaignOfDataUrl` -
  reselect's `weakMapMemoize`), so the same campaign always gives the **same
  promise**. A locator for the latest version resolves to the newest row stored
  for that user and name
* `selectCurrentCampaignPromise` - the same, for the campaign being played
* `loadCampaignFromApi` (`campaignApiHelpers.ts`) loads from any source and
  awaits the decode, giving an `ApiResult` of the campaign

Where the campaign is read:

| # | reader | reads |
| --- | --- | --- |
| 1 | the game engine (ticks, room changes, rendering) | `gameState.campaign` - set by `loadGameState` from the campaign `gameMain` awaited before building the game; never saved |
| 2 | components | `useCurrentCampaign()` - via `useSettledPromise` |
| 3 | thunks | `await selectMaybeCampaignPromise(...)` or `loadCampaignFromApi` |

`useSettledPromise(promise)` (`src/utils/react/useSettledPromise.ts`)
gives what a promise settles to. With no value yet it suspends (`use`)
to the nearest `Suspense` boundary - menu dialogs have one in `LazyDialog` -
and once it has one, it keeps giving it while a newer promise is pending. The
promise must be stable (from a memoised selector): `use` tracks it by identity.

## In components: `useXRequest`

Each api has a hook per endpoint, named after it:

```ts
const { data, errors, isError, isLoading, requestAgain } =
  useCampaignDirectoryRequest("published");
const { data: username } = useUsernameRequest(user ? user.id : skipRequest);
const { data: authProviders = [] } = useAuthProvidersRequest();
```

* makes the request on mount and whenever its args change (a no-op if already requested this
  session or in flight), then reads the result from the store
* `skipRequest` (from `createUseRequest.ts`) in place of args makes no request
* args are an effect dependency: **memoise object args** (eg `useMemo`, as
  `useCampaignIsStale` does), or the effect re-runs every render
* `isLoading`: nothing stored yet and a request in flight or about to start - not
  set while making a new request for something already shown
* `requestAgain()` forces a fresh request, eg on a dialog's mount to show the latest

## Outside components: `makeXRequestThunk`

```ts
const result = await dispatch(
  makeCampaignDirectoryRequestThunk("published", { forceNewRequest: true }),
);
if (result.type === "rejected") {
  console.error(result.errors);
} else {
  showDirectory(result.data);
}
```

Returns an `ApiResult` (`{ type: "fulfilled", data }` or
`{ type: "rejected", errors }`) and never throws. Same rules as the hook: joins
a request in flight, skips a fulfilled one unless `forceNewRequest`, retries a
rejected one. `campaignApiHelpers.ts` wraps the campaign ones for callers that
dispatch on the store directly (`gameMain`, the editor's save/load thunks).

## Requests that aren't cached: `apiRequestThunk`

For saves and other one-off requests: keeps the status of the request (so it
counts towards loading) and returns an `ApiResult`, but never skips. See
`saveCampaignViaApi`, a `post` at `latestCampaignVersion`.

## Loading state

* `selectIsLoading` - any request pending, or assets loading (the loading border)
* `selectIsGameLoading` - assets, or the current db campaign's request
* `selectIsAnyCampaignRequestPending` - the editor's loading-campaign dialog
* `selectRequestStatus(state, request)` for one request

## Adding something to load

1. an endpoint in the api for its source: a name and a `load(args)` with its
   argument typed. All other types, the hook and the thunk follow from it
2. export its hook and/or thunk from the api's destructured exports
3. `campaignsApi` and `githubApi` are in the cold-path `store` chunk: dynamically
   import anything heavy inside `load`, as `campaign` does with
   `loadCampaignRow.import.ts`
4. to be available offline, set `persist` and `fallbackToPreviousOnFailure`. Store
   what the api gives, so a format change is handled when decoding, not by
   migrating stored state

For a new source, make a new api, and add it to `apiReducers` (both stores) or to
the editor's or game's part of `store.ts`.

## The logged-in user

The Supabase client owns who is logged in. The `supabaseUser` endpoint asks it,
and `syncSupabaseUserToStore` (called once, in the editor's `main.tsx`) listens to
the client to keep the store's user the same as its own.

## Tests

* `createApiSlice.test.ts` - keys, statuses and pending checks
* `createApi.test.ts` - sharing in-flight requests, once per session, forcing,
  retrying and falling back after failure, and two apis in one store
* `createApiPersistConfig.test.ts` - which endpoints are persisted

All use made-up endpoints, and `createApi.test.ts` its own stores, never ours.

* `gameStartedWithCampaign` (`src/_testUtils/initStoreForTests.ts`) starts a
  game on the campaign's locator; the engine reads the campaign from the game
  state, so tests put nothing in the api slices
* e2e: `describeBootProgress` (`e2e/testUtils/gameStateQueries.ts`) lists every
  request's status when a boot stalls
