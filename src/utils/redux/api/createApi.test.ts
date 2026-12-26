import {
  combineSlices,
  configureStore,
  createListenerMiddleware,
  type Slice,
} from "@reduxjs/toolkit";
import { expect, test } from "vitest";

import { createApi } from "./createApi";
import type { ApiResult } from "./createRequestThunks";

const listenerMiddleware = createListenerMiddleware();
const { startListening } = listenerMiddleware;

const createStoreWith = <ApiSlice extends Slice>(apiSlice: ApiSlice) =>
  configureStore({
    reducer: combineSlices(apiSlice),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  });

test("requests of the same thing while one is in flight share it", async () => {
  let requestCount = 0;
  let finishRequest = () => {};
  const { slice, makeUsernameRequestThunk } = createApi({
    name: "users",
    startListening,
    endpoints: {
      username: {
        async load(_userId: string) {
          requestCount++;
          await new Promise<void>((resolve) => {
            finishRequest = resolve;
          });
          return "heels";
        },
      },
    },
    extraReducers() {},
  });
  const store = createStoreWith(slice);

  const firstRequest = store.dispatch(makeUsernameRequestThunk("user1"));
  const secondRequest = store.dispatch(makeUsernameRequestThunk("user1"));
  finishRequest();

  expect<[Array<ApiResult<string>>, number]>([
    await Promise.all([firstRequest, secondRequest]),
    requestCount,
  ]).toEqual([
    [
      { type: "fulfilled", data: "heels" },
      { type: "fulfilled", data: "heels" },
    ],
    1,
  ]);
});

test("something requested this session is requested again only if forced", async () => {
  let requestCount = 0;
  const { slice, makeUsernameRequestThunk } = createApi({
    name: "users",
    startListening,
    endpoints: {
      username: { load: async (_userId: string) => `head${++requestCount}` },
    },
    extraReducers() {},
  });
  const store = createStoreWith(slice);

  expect<Array<ApiResult<string>>>([
    await store.dispatch(makeUsernameRequestThunk("user1")),
    await store.dispatch(makeUsernameRequestThunk("user1")),
    await store.dispatch(
      makeUsernameRequestThunk("user1", { forceNewRequest: true }),
    ),
  ]).toEqual([
    { type: "fulfilled", data: "head1" },
    { type: "fulfilled", data: "head1" },
    { type: "fulfilled", data: "head2" },
  ]);
});

test("a failed request is tried again on the next request", async () => {
  let requestCount = 0;
  const { slice, makeUsernameRequestThunk } = createApi({
    name: "users",
    startListening,
    endpoints: {
      username: {
        async load(_userId: string) {
          requestCount++;
          if (requestCount === 1) {
            throw new Error("offline");
          }
          return "heels";
        },
      },
    },
    extraReducers() {},
  });
  const store = createStoreWith(slice);

  expect<Array<ApiResult<string>>>([
    await store.dispatch(makeUsernameRequestThunk("user1")),
    await store.dispatch(makeUsernameRequestThunk("user1")),
  ]).toEqual([
    { type: "rejected", errors: expect.any(Array) },
    { type: "fulfilled", data: "heels" },
  ]);
});

test("different args are requested and kept separately", async () => {
  const { slice, selectApiData, makeUsernameRequestThunk } = createApi({
    name: "users",
    startListening,
    endpoints: {
      username: { load: async (userId: string) => `name of ${userId}` },
    },
    extraReducers() {},
  });
  const store = createStoreWith(slice);

  await store.dispatch(makeUsernameRequestThunk("user1"));
  await store.dispatch(makeUsernameRequestThunk("user2"));

  expect([
    selectApiData(store.getState(), { endpoint: "username", args: "user1" }),
    selectApiData(store.getState(), { endpoint: "username", args: "user2" }),
  ]).toEqual(["name of user1", "name of user2"]);
});

type ScoreArgs = "latest" | "round1" | "round2";
type Score = { round: ScoreArgs; points: number };

test("keepUnder and findKept give what was asked for under other args", async () => {
  const { slice, selectApiData, makeScoreRequestThunk } = createApi({
    name: "scores",
    startListening,
    endpoints: {
      score: {
        load: async (_round: ScoreArgs): Promise<Score> => ({
          round: "round2",
          points: 3,
        }),
        keepUnder: ({ round }: Score) => round,
        findKept: (scores: Iterable<Score>, round: ScoreArgs) =>
          round === "latest" ? Iterator.from(scores).next().value : undefined,
      },
    },
    extraReducers() {},
  });
  const store = createStoreWith(slice);

  const latestResult = await store.dispatch(makeScoreRequestThunk("latest"));

  expect([
    latestResult,
    selectApiData(store.getState(), { endpoint: "score", args: "round2" }),
    selectApiData(store.getState(), { endpoint: "score", args: "latest" }),
    selectApiData(store.getState(), { endpoint: "score", args: "round1" }),
  ]).toEqual([
    { type: "fulfilled", data: { round: "round2", points: 3 } },
    { round: "round2", points: 3 },
    { round: "round2", points: 3 },
    undefined,
  ]);
});

test("an answer of null is given as null", async () => {
  const { slice, selectApiData, makeUserRequestThunk } = createApi({
    name: "auth",
    startListening,
    endpoints: { user: { load: async (): Promise<null | string> => null } },
    extraReducers() {},
  });
  const store = createStoreWith(slice);

  await store.dispatch(makeUserRequestThunk());

  expect(
    selectApiData(store.getState(), { endpoint: "user", args: undefined }),
  ).toBeNull();
});

test("two apis in one store keep their answers apart", async () => {
  const usersApi = createApi({
    name: "users",
    startListening,
    endpoints: { username: { load: async (_userId: string) => "head" } },
    extraReducers() {},
  });
  const scoresApi = createApi({
    name: "scores",
    startListening,
    endpoints: { username: { load: async (_userId: string) => 3 } },
    extraReducers() {},
  });
  const store = configureStore({
    reducer: combineSlices(usersApi.slice, scoresApi.slice),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  });

  await store.dispatch(usersApi.makeUsernameRequestThunk("user1"));
  await store.dispatch(scoresApi.makeUsernameRequestThunk("user1"));

  const address = { endpoint: "username", args: "user1" } as const;
  expect([
    usersApi.selectApiData(store.getState(), address),
    scoresApi.selectApiData(store.getState(), address),
  ]).toEqual(["head", 3]);
});

test.for<{
  fallbackToPreviousOnFailure: boolean;
  expected: ApiResult<string>;
}>([
  {
    fallbackToPreviousOnFailure: true,
    expected: { type: "fulfilled", data: "heels" },
  },
  {
    fallbackToPreviousOnFailure: false,
    expected: { type: "rejected", errors: expect.any(Array) },
  },
])(
  "with fallbackToPreviousOnFailure: $fallbackToPreviousOnFailure, a failed request with a previous result is $expected.type",
  async ({ fallbackToPreviousOnFailure, expected }) => {
    const { slice, makeUsernameRequestThunk } = createApi({
      name: "users",
      startListening,
      endpoints: {
        username: {
          async load(_userId: string): Promise<string> {
            throw new Error("offline");
          },
          fallbackToPreviousOnFailure,
        },
      },
      extraReducers() {},
    });
    const store = createStoreWith(slice);
    store.dispatch(
      slice.actions.dataLoaded({
        endpoint: "username",
        args: "user1",
        data: "heels",
      }),
    );

    expect([
      await store.dispatch(makeUsernameRequestThunk("user1")),
      await store.dispatch(makeUsernameRequestThunk("user2")),
    ]).toEqual([expected, { type: "rejected", errors: expect.any(Array) }]);
  },
);
