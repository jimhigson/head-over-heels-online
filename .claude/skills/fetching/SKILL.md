---
name: fetching
description: How the game and editor load and save remote data (db campaigns and the campaign directory, the logged-in user, auth providers, usernames, the latest GitHub release) through the `api` slice - `Fetchable`, `useFetched`, `fetchThunk`, `apiRequestThunk`, request statuses and offline persistence. Use when adding or changing anything fetched from or saved to an api, reading loading state, or touching how campaigns are loaded.
---

## The model

Everything loaded from or saved to an api lives in one slice, `api`
(`src/store/slices/api/apiSlice.ts`). It is not a general fetching library: each
thing fetched has its own typed field in `ApiState` (`campaigns`,
`campaignDirectories`, `usernames`, `supabaseUser`, ...), plus one `requests`
map from `RequestKey` to `RequestStatus` (`pending` / `fulfilled` /
`rejected` with `errors`).

* **fetched once per session**: a result is kept for the whole session, with no
  expiry and no subscriber counting. It is fetched again only when asked with
  `forceRefetch`, or when its last attempt failed
* **one fetch at a time**: anything asking for a request already in flight joins
  it (waits for its status to settle) rather than starting another
* **status is per session**: `requests` is never persisted, so anything restored
  from storage has no status and is fetched once per session, with the restored
  copy as the offline fallback (`fetchedOrStored`)
* **persisted**: only `campaignRows` and `campaignDirectories` (the whitelist in
  `src/store/persist/persist.ts`, key `hohol/api`). Campaign rows are kept
  exactly as the db gives them - the columnar-encoded blob - and decoded (and
  migrated) on every load by `campaignFromRow`, so a row kept by an older
  release still loads. The original campaign and `data:` playtest campaigns
  never come from the db, so are never persisted
* `clearAllData` resets the whole slice

## In components: `useFetched`

```ts
const { data, errors, isError, isLoading, refetch } = useFetched(
  campaignDirectoryFetchable,
  "published",
);
const { data: username } = useFetched(
  usernameFetchable,
  user ? user.id : skipFetch,
);
const { data: authProviders = [] } = useFetched(authProvidersFetchable, undefined);
```

* fetches on mount and whenever `arg` changes (a no-op if already fetched this
  session or in flight), then reads the result from the store
* `skipFetch` in place of an arg fetches nothing; fetchables with no arg take
  `undefined`
* `arg` is an effect dependency: **memoise object args** (eg `useMemo`, as
  `useCampaignIsStale` does), or the effect re-runs every render
* `isLoading`: nothing stored yet and a fetch in flight or about to start - not
  set while refetching something already shown
* `refetch()` forces a fresh fetch, eg on a dialog's mount to show the latest

## Outside components: `fetchThunk`

```ts
const result = await dispatch(
  fetchThunk(campaignFetchable, campaignLocator, { forceRefetch: true }),
);
if (result.type === "rejected") {
  console.error(result.errors);
} else {
  use(result.data);
}
```

Returns an `ApiResult` (`{ type: "fulfilled", data }` or
`{ type: "rejected", errors }`) and never throws. Same rules as the hook: joins
a fetch in flight, skips a fulfilled one unless `forceRefetch`, retries a
rejected one. `campaignApiHelpers.ts` wraps the campaign ones for callers that
dispatch on the store directly (`gameMain`, the editor's save/load thunks).

## Requests that aren't cached: `apiRequestThunk`

For saves and other one-off requests: keeps the status under a `RequestKey` (so
it counts towards loading) and returns an `ApiResult`, but stores nothing and
never skips. See `saveCampaignViaApi`.

## Loading state

* `selectIsLoading` - any request pending, or assets loading (the loading border)
* `selectIsGameLoading` - assets, or the current campaign's request
* `selectIsAnyCampaignRequestPending` - the editor's loading-campaign dialog
* `selectRequestStatus(state, requestKey)` for one request

## Adding something to fetch

1. a field for it in `ApiState` and `initialState`, and an intent-named
   reducer that stores it (`xLoaded`)
2. a member of `RequestKey` (a template literal if it is keyed by arg)
3. `xFetchable.ts` exporting a `Fetchable<Arg, Result>` - `requestKey(arg)`,
   `select(state, arg)`, `fetchAndStoreThunk(arg)` (fetch, dispatch the
   reducer, return the result, throw on failure)
4. fetchables in the game are in the cold-path `store` chunk: dynamically import
   anything heavy inside `fetchAndStoreThunk`, as `campaignFetchable` does with
   `loadCampaignThunk.import.ts`
5. to be available offline, add its field to the persist whitelist and use
   `fetchedOrStored` in `fetchAndStoreThunk`. Store what the api gives, so a
   format change is handled when decoding, not by migrating stored state

## Kept current by subscription

The logged-in user is fetched by `supabaseUserFetchable` and then kept current
by `registerSupabaseUserSubscriptionListener` (registered in the editor's
`main.tsx`), which subscribes to auth changes on the first request.

## Tests

* `fetchThunk.test.ts` - sharing in-flight fetches, once per session, forcing,
  retrying after failure
* `gameStartedWithCampaign` (`src/_testUtils/initStoreForTests.ts`) puts a
  campaign in the slice as if fetched
* e2e: `describeBootProgress` (`e2e/testUtils/gameStateQueries.ts`) lists every
  request's status when a boot stalls
