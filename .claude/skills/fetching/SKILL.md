---
name: fetching
description: How the game and editor load and save remote data (db campaigns and the campaign directory, the original campaign, the logged-in user, auth providers, usernames, the latest GitHub release) and assets (sounds, fonts and spritesheet art), and draw the editor's room previews, through the `campaigns`, `auth`, `github`, `sounds`, `fonts`, `spritesheetArt` and `roomPreviews` api slices - `createApi`, endpoint definitions, the generated `useXRequest` hooks and `loadX`, `postX` and `forgetX` functions, `dataLoaded`, request statuses and offline persistence. Use when adding or changing anything loaded from or saved to an api, reading loading state, or touching how campaigns are loaded.
---

## The model

Everything loaded from or saved to an api lives in a slice made by `createApi`,
as `{ cache, requests }`:

* `src/utils/redux/api/` - a small generic framework. `createApi` makes a slice
  from a set of endpoint definitions, with a hook and a selector for each endpoint, and `bindToStore` for functions to use outside components.
  It imports nothing from the app: the slice's name is passed in
* `src/store/slices/campaigns/`, `auth/`, `github/`, `sounds/`, `fonts/` and `spritesheetArt/` - our use of it, a slice per
  source of data:

| # | api | endpoints | in |
| --- | --- | --- | --- |
| 1 | `campaignsApi` | `byLocator`, `directory`, `latestVersionNumber`, `username`, `versions` | game and editor |
| 2 | `authApi` | `currentUser`, `providers` | editor only |
| 3 | `githubApi` | `latestRelease` | game and editor |
| 4 | `soundsApi` | `byId` | game and editor |
| 5 | `fontsApi` | `ui` | game and editor |
| 6 | `spritesheetArtApi` | `original` | game and editor |
| 7 | `roomPreviewsApi` (in `src/editor/roomPreview/`) | `image` | editor only |

How it works:

* **one place per answer**: `cache[endpoint][key]` holds what the endpoint
  answered for those args. The key is the args as json with sorted keys, so
  property order doesn't matter but **every property counts**: pass only the
  fields in the endpoint's `args` type. Asking with `undefined`
  (eg `authApi`'s `currentUser` and `providers`) is
  asking with `{}`
* **read with the endpoint's own selector**, `selectX(state, args)` (eg
  `selectCampaignsByLocator`), or `selectApiData(state, { endpoint, args })` where
  the endpoint isn't known until run time.
  An endpoint's record doesn't exist until something is stored in it
* **stored as received**: answers are kept as the api gives them. Other views of
  them (eg a campaign decoded from its db row) come from caching selectors, not
  a second copy in the store
* **a request's answers are stored with its status**, in one `requestFulfilled`
  action however many there are. Data that arrives some other way (eg the auth
  client's events) is stored with `dataLoaded({ endpoint, args, data })`,
  type-checked per endpoint, which changes no status
* **request statuses mirror the cache**: `requests` has the same shape, holding
  each request's `RequestStatus` (`pending` / `fulfilled` / `rejected` with
  its `error`) by method (`get` / `post`) at the same place as its answer. A
  request is addressed as `{ endpoint, args, method }`
* **requested once per session**: a result is kept for the whole session, with no
  expiry and no subscriber counting. It is requested again only when asked with
  `forceNewRequest`, or when its last attempt failed
* **one request at a time**: anything asking for a request already in flight joins
  it (is given the same result) rather than starting another
* **status is per session**: `requests` is never persisted, so anything restored
  from storage has no status and is requested once per session, with the restored
  copy as the offline fallback (below)
* **`load` only loads**: it returns the data or throws. The framework stores the
  data, and keeps the request's status
* **`fallbackToPreviousOnFailure`** on an endpoint: a failed request gives the
  previous result for the same args, if there is one, as fulfilled
* **`persist`** on an endpoint: its data is kept between sessions - all of it if
  `true`, or a function chooses, given each and everything the endpoint has kept
  (eg only the newest version of each campaign). `createApiPersistConfig` makes the
  redux-persist config from this, and `src/store/persist/persist.ts` adds the
  key, version and storage. Only `campaignsApi` is persisted
* **`addToCache`** on an endpoint, for data that isn't simply kept as its answer to
  the args it was asked with. It calls `writeToCache(endpointDefinition, args, data)`
  for everything to keep: `this` is its own endpoint, and any other in the same api
  is given by its definition. Make both endpoints consts outside `createApi`, and
  annotate every parameter, or the api's types can't be inferred. Called with what was
  loaded, or posted, but never if that failed. Writing doesn't count as requesting,
  so what was written is still loaded when next asked for
* **`loadError` and `postError`** on an endpoint make its error, which must be
  serialisable, from what `load` or `post` threw. Its type is given by the hook, the
  `loadX` and `postX` functions and the request's status. Without one, the error is a `SerialisableError[]`:
  what was thrown, and its causes
* **`lookupInCache`** on an endpoint finds data asked for by one set of args and
  kept under another (eg asked for as 'the latest', kept by version)
* **`cacheKey`** on an endpoint chooses the key, for args too big to be one, or if
  only one answer should be kept however some of them change. Eg a room's preview is
  asked for with the room's id and its json, and kept under the id. If any arg has
  changed (by `===`) since it was last asked for, it is loaded again. Until then the
  hook and selector give the earlier answer. A load that has been replaced by a newer
  one isn't kept
* **`externalCache`** on an endpoint, for data that can't be serialised: its
  requests' statuses are in the store as usual, but the data is kept beside it.
  Hooks, `load` functions and selectors give it like any other, so callers needn't
  know where it is kept. It can't be persisted
* **`initialExtraState`** on an api: other state kept in its slice, beside `cache`
  and `requests`. Changed by `extraReducers` (eg `isLoggedOut` in `auth`), never
  persisted, and kept by `clearAllReducer`
* `clearAllData` resets every api slice but `sounds`, `fonts` and `spritesheetArt`, which a running game is using

## Campaigns

The `byLocator` endpoint loads a campaign from any source, chosen by its locator
(its `type`), so callers never need to know which it is. The store keeps a
`CampaignInStore` (`src/store/slices/campaigns/CampaignInStore.ts`), whose `type` says how to read it:

| # | type | used by | kept between sessions |
| --- | --- | --- | --- |
| 1 | `campaign` | the original campaign, and those in a playtest url | no - neither needs the network |
| 2 | `campaignDbRowDao` | db campaigns | yes |

Db campaigns are kept as their db row (`CampaignDbRowDao`), so stay compressed and take
little local storage. The row's columns give the format, locator and published flag. They
are kept under their actual version, never as 'latest'. `decodeCampaignDbRowDao` gives
the `Campaign` in a row.

Decompressing (the browser's gzip, then the columnar decoder) is async, so
campaign selectors give **promises**:

* `selectMaybeCampaignPromise` (`selectMaybeCampaignPromise.ts`) - the
  campaign, or `undefined` if it isn't loaded. Each campaign is decoded
  once (`stableCampaignPromise` - reselect's `weakMapMemoize`), so the same
  campaign always gives the **same promise**. A locator for the latest version
  resolves to the newest stored for that user and name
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

Each api has a hook per endpoint, named after the api and the endpoint, as are the
functions to load it (`X` in the names here). So an endpoint's name needn't repeat its api's:

```ts
const { data, error, isLoading, requestAgain } =
  useCampaignsDirectoryRequest({ publishedOnly: true });
const { data: username } = useCampaignsUsernameRequest(
  user && { userId: user.id },
  { skip: user === undefined },
);
const { data: authProviders = [] } = useAuthProvidersRequest();
```

* makes the request on mount and whenever its args change (a no-op if already requested this
  session or in flight), then reads the result from the store
* `{ skip: true }` in the options makes no request. Where `skip` is given, args
  can be `undefined`, for when they aren't known yet. If `skip` turns out false
  with `undefined` args, `load` throws and the hook gives an `error`
* args are always an object, even for one option, and compared by their contents,
  so can be written inline
* `isLoading`: nothing stored yet and a request in flight or about to start - not
  set while making a new request for something already shown
* `requestAgain()` forces a fresh request, eg on a dialog's mount to show the latest

## Outside components: `loadX`

```ts
const result = await loadCampaignsDirectory(
  { publishedOnly: true },
  { forceNewRequest: true },
);
if (result.status === "rejected") {
  console.error(result.reason);
} else {
  showDirectory(result.value);
}
```

`createApi` can't make these itself, since the store imports the api's slice. It
gives `bindToStore(store)`, which returns every `loadX`, `postX` and `forgetX` of the
api, all using that store. Each api calls it in a file beside its slice, named
without the `Slice` (eg `campaignsApi.ts`), and callers import from there. Never
import that file from anything the store imports. Tests bind to a store of their own.

Returns an `ApiResult` (`{ status: "fulfilled", value }` or
`{ status: "rejected", reason }`, like `Promise.allSettled` gives) and **never
throws**, so a caller that ignores the result hides a failure. Same rules as the
hook: joins a request in flight, skips a fulfilled one unless `forceNewRequest`,
retries a rejected one.

Only the caller that wants the data decides to throw. Helpers in between (eg
`loadSoundCategory`) give back an `ApiResult` too. A caller that can't go on
without the data uses `dataOrThrow`:

```ts
const fontFace = dataOrThrow(
  await loadFontsUi({ variant }),
  "could not load the ui font",
);
```

## Saving: `postX`

An endpoint with a `post(args, body)` also has a function to post to it:

```ts
const result = await postCampaignsByLocator(campaignLocator, body);
```

It posts every time it is called, keeps the request's status (so it counts
towards loading) under the `post` method, and returns an `ApiResult` of what
`post` returned.

`post` gives the endpoint's data as it is after posting, which is kept as if it had
been loaded. It throws if what was sent is refused, so nothing is kept. A saved
campaign is kept at `byLocator`, and its version at `latestVersionNumber`. A failed
save gives a `SaveFailure`, saying if it was a conflict, not logged in, or the network.

## Forgetting: `forgetX`

`forgetRoomPreviewsImage(args)` removes what is kept for some args and
the status of its requests, so it is loaded again when next asked for - straight away,
if a component is showing it. If it is being loaded at the time, what that gives isn't
kept. To forget everything an api has in the store, add `clearAllReducer` to its
`extraReducers`.

## Background requests

`{ background: true }`, given to a hook or a `loadX`, is for loading something
before anybody needs it (eg the main menu gets the community games ready). It
doesn't count as loading, and the endpoint's `load` is told, so it can use a low
priority. If something else asks for the same thing meanwhile, it stops being a
background request, but keeps the priority it was sent with.

## Reacting to something loading

Do it in a listener for the api's `requestFulfilled` action, not in `load` or by
each caller: `registerFontsListeners` adds every font to the document as it
loads. It runs before the `loadX` that made the request gives its result.

## Loading state

* `useIsAnyApiRequestInProgress` (or its selector,
  `selectIsAnyApiRequestInProgress`) - any request pending, to any api in the
  store. Finds every api made by `createApi` by itself. The loading border passes
  `ignoreBackground: true`, to leave out requests nobody is waiting for
* whether the game has loaded (the crowns dialog) isn't asked of the store:
  there is a `gameApi` once everything `gameMain` waits for is ready
* `selectIsAnyCampaignRequestInProgress` - the editor's loading-campaign dialog
* `selectRequestStatus(state, request)` for one request

## Adding something to load

1. an endpoint in the api for its source: a name and a `load(args)` with its
   argument typed. All other types, the hook and the functions follow from it
2. export its hook and/or functions from the api's destructured exports
3. `campaignsApi` and `githubApi` are in the cold-path `store` chunk: dynamically
   import anything heavy inside `load`, as `campaignsApi` does for the db client
   with `campaignDbClient.import.ts`
4. to be available offline, set `persist` and `fallbackToPreviousOnFailure`. Store
   what the api gives, so a format change is handled when decoding, not by
   migrating stored state

For a new source, make a new api, and add its reducer to `store.ts`.

## The logged-in user

The Supabase client owns who is logged in. `authApi`'s `currentUser` endpoint asks it,
and `syncSupabaseUserToStore` (called once, in the editor's `main.tsx`) listens to
the client to keep the store's user the same as its own.

Logging out leaves the user's data in the store, and sets `isLoggedOut`, the
`auth` slice's extra state, which only the client's events change. The client can give a
request's answer after it has logged out, so the data alone doesn't mean
somebody is logged in: read the user with `selectLoggedInUser` or
`useLoggedInUser`, which check both.

## Tests

* `createApiSlice.test.ts` - keys, statuses and pending checks
* `createApi.test.ts` - sharing in-flight requests, once per session, forcing,
  retrying and falling back after failure, and two apis in one store
* `createApiPersistConfig.test.ts` - which data is persisted

All use made-up endpoints, and `createApi.test.ts` its own stores, never ours.

* `gameStartedWithCampaign` (`src/_testUtils/initStoreForTests.ts`) starts a
  game on the campaign's locator; the engine reads the campaign from the game
  state, so tests put nothing in the api slices
* builds with `VITE_TIME_API_CALLS` set log every request when it starts and
  settles, as eg `[api] get campaigns.username {"userId":…} finished in 52ms`.
  Visual-regression builds have it on
* e2e: `describeBootProgress` (`e2e/testUtils/gameStateQueries.ts`) lists every
  request's status when a boot stalls
