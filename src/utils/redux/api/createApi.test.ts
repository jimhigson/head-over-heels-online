import {
  combineSlices,
  configureStore,
  createAction,
  type Slice,
} from "@reduxjs/toolkit";
import { expect, test } from "vitest";

import { clearAllReducer } from "./clearAllReducer";
import { createApi } from "./createApi";
import { selectIsAnyApiRequestInProgress } from "./createApiSlice";
import type { ApiResult } from "./createRequestThunks";
import type { EntriesByArgs, LoadOptions, WriteToCache } from "./types";

const createStoreWith = <ApiSlice extends Slice>(apiSlice: ApiSlice) =>
  configureStore({
    reducer: combineSlices(apiSlice),
  });

test("requests of the same thing while one is in flight share it", async () => {
  let requestCount = 0;
  let finishRequest = () => {};
  const { slice, bindToStore } = createApi({
    name: "users",
    endpoints: {
      username: {
        async load(_args: { userId: string }) {
          requestCount++;
          await new Promise<void>((resolve) => {
            finishRequest = resolve;
          });
          return "heels";
        },
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadUsersUsername } = bindToStore(store);

  const firstRequest = loadUsersUsername({ userId: "user1" });
  const secondRequest = loadUsersUsername({ userId: "user1" });
  finishRequest();

  expect<[Array<ApiResult<string>>, number]>([
    await Promise.all([firstRequest, secondRequest]),
    requestCount,
  ]).toEqual([
    [
      { status: "fulfilled", value: "heels" },
      { status: "fulfilled", value: "heels" },
    ],
    1,
  ]);
});

test("something requested this session is requested again only if forced", async () => {
  let requestCount = 0;
  const { slice, bindToStore } = createApi({
    name: "users",
    endpoints: {
      username: {
        load: async (_args: { userId: string }) => `head${++requestCount}`,
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadUsersUsername } = bindToStore(store);

  expect<Array<ApiResult<string>>>([
    await loadUsersUsername({ userId: "user1" }),
    await loadUsersUsername({ userId: "user1" }),
    await loadUsersUsername({ userId: "user1" }, { forceNewRequest: true }),
  ]).toEqual([
    { status: "fulfilled", value: "head1" },
    { status: "fulfilled", value: "head1" },
    { status: "fulfilled", value: "head2" },
  ]);
});

test("a failed request is tried again on the next request", async () => {
  let requestCount = 0;
  const { slice, bindToStore } = createApi({
    name: "users",
    endpoints: {
      username: {
        async load(_args: { userId: string }) {
          requestCount++;
          if (requestCount === 1) {
            throw new Error("offline");
          }
          return "heels";
        },
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadUsersUsername } = bindToStore(store);

  expect<Array<ApiResult<string>>>([
    await loadUsersUsername({ userId: "user1" }),
    await loadUsersUsername({ userId: "user1" }),
  ]).toEqual([
    { status: "rejected", reason: expect.any(Array) },
    { status: "fulfilled", value: "heels" },
  ]);
});

test("different args are requested and kept separately", async () => {
  const { slice, selectApiData, bindToStore } = createApi({
    name: "users",
    endpoints: {
      username: {
        load: async ({ userId }: { userId: string }) => `name of ${userId}`,
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadUsersUsername } = bindToStore(store);

  await loadUsersUsername({ userId: "user1" });
  await loadUsersUsername({ userId: "user2" });

  expect([
    selectApiData(store.getState(), {
      endpoint: "username",
      args: { userId: "user1" },
    }),
    selectApiData(store.getState(), {
      endpoint: "username",
      args: { userId: "user2" },
    }),
  ]).toEqual(["name of user1", "name of user2"]);
});

type ScoreArgs = { round: "latest" | "round1" | "round2" };
type Score = ScoreArgs & { points: number };

test("addToCache and lookupInCache give what was asked for under other args", async () => {
  const score = {
    load: async (_args: ScoreArgs): Promise<Score> => ({
      round: "round2",
      points: 3,
    }),
    lookupInCache: (scores: EntriesByArgs<Score>, { round }: ScoreArgs) =>
      round === "latest" ? Object.values(scores)[0] : undefined,
    addToCache(writeToCache: WriteToCache, score: Score) {
      writeToCache(this, { round: score.round }, score);
    },
  };
  const { slice, selectApiData, bindToStore } = createApi({
    name: "scores",
    endpoints: {
      score,
    },
  });
  const store = createStoreWith(slice);
  const { loadScoresScore } = bindToStore(store);

  const latestResult = await loadScoresScore({ round: "latest" });

  expect([
    latestResult,
    selectApiData(store.getState(), {
      endpoint: "score",
      args: { round: "round2" },
    }),
    selectApiData(store.getState(), {
      endpoint: "score",
      args: { round: "latest" },
    }),
    selectApiData(store.getState(), {
      endpoint: "score",
      args: { round: "round1" },
    }),
  ]).toEqual([
    { status: "fulfilled", value: { round: "round2", points: 3 } },
    { round: "round2", points: 3 },
    { round: "round2", points: 3 },
    undefined,
  ]);
});

test("an answer of null is given as null", async () => {
  const { slice, selectAuthUser, bindToStore } = createApi({
    name: "auth",
    endpoints: { user: { load: async (): Promise<null | string> => null } },
  });
  const store = createStoreWith(slice);
  const { loadAuthUser } = bindToStore(store);

  await loadAuthUser();

  expect(selectAuthUser(store.getState())).toBeNull();
});

test("an endpoint's selector gives its answer to the args, or undefined if it has none", async () => {
  const { slice, selectUsersUsername, bindToStore } = createApi({
    name: "users",
    endpoints: {
      username: {
        load: async ({ userId }: { userId: string }) => `name of ${userId}`,
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadUsersUsername } = bindToStore(store);

  await loadUsersUsername({ userId: "user1" });

  expect([
    selectUsersUsername(store.getState(), { userId: "user1" }),
    selectUsersUsername(store.getState(), { userId: "user2" }),
  ]).toEqual(["name of user1", undefined]);
});

test("a background request can be ignored as in progress, until something else asks for it", async () => {
  const loadedWith: Array<LoadOptions> = [];
  let finishRequest = () => {};
  const { slice, bindToStore } = createApi({
    name: "users",
    endpoints: {
      username: {
        async load(_args: { userId: string }, options: LoadOptions) {
          loadedWith.push(options);
          await new Promise<void>((resolve) => {
            finishRequest = resolve;
          });
          return "heels";
        },
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadUsersUsername } = bindToStore(store);

  const backgroundRequest = loadUsersUsername(
    { userId: "user1" },
    { background: true },
  );
  const inProgressInBackground = selectIsAnyApiRequestInProgress(
    store.getState(),
  );
  const inProgressIgnoringBackground = selectIsAnyApiRequestInProgress(
    store.getState(),
    { ignoreBackground: true },
  );
  const awaitedRequest = loadUsersUsername({ userId: "user1" });
  const inProgressOnceAskedFor = selectIsAnyApiRequestInProgress(
    store.getState(),
    { ignoreBackground: true },
  );
  finishRequest();

  expect([
    inProgressInBackground,
    inProgressIgnoringBackground,
    inProgressOnceAskedFor,
    await Promise.all([backgroundRequest, awaitedRequest]),
    loadedWith,
  ]).toEqual([
    true,
    false,
    true,
    [
      { status: "fulfilled", value: "heels" },
      { status: "fulfilled", value: "heels" },
    ],
    [{ background: true }],
  ]);
});

test("data kept outside the store is given by the thunk, but only its status is stored", async () => {
  // a function, since a store can't hold one:
  const play = () => {};
  let loadCount = 0;
  const { slice, selectApiData, bindToStore } = createApi({
    name: "sounds",
    endpoints: {
      sound: {
        async load(_args: { soundId: string }) {
          loadCount++;
          return play;
        },
        externalCache: true,
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadSoundsSound } = bindToStore(store);

  const joinedResults = await Promise.all([
    loadSoundsSound({ soundId: "jump" }),
    loadSoundsSound({ soundId: "jump" }),
  ]);
  const laterResult = await loadSoundsSound({ soundId: "jump" });

  expect({
    results: [...joinedResults, laterResult],
    loadCount,
    kept: selectApiData(store.getState(), {
      endpoint: "sound",
      args: { soundId: "jump" },
    }),
    notLoaded: selectApiData(store.getState(), {
      endpoint: "sound",
      args: { soundId: "walk" },
    }),
    state: store.getState().sounds,
  }).toEqual({
    results: [
      { status: "fulfilled", value: play },
      { status: "fulfilled", value: play },
      { status: "fulfilled", value: play },
    ],
    loadCount: 1,
    kept: play,
    notLoaded: undefined,
    state: {
      cache: {},
      requests: {
        sound: {
          '{"soundId":"jump"}': {
            get: { type: "fulfilled", args: { soundId: "jump" } },
          },
        },
      },
    },
  });
});

test("two apis in one store keep their answers apart", async () => {
  const usersApi = createApi({
    name: "users",
    endpoints: {
      username: { load: async (_args: { userId: string }) => "head" },
    },
  });
  const scoresApi = createApi({
    name: "scores",
    endpoints: { username: { load: async (_args: { userId: string }) => 3 } },
  });
  const store = configureStore({
    reducer: combineSlices(usersApi.slice, scoresApi.slice),
  });
  const { loadUsersUsername } = usersApi.bindToStore(store);
  const { loadScoresUsername } = scoresApi.bindToStore(store);

  await loadUsersUsername({ userId: "user1" });
  await loadScoresUsername({ userId: "user1" });

  const address = { endpoint: "username", args: { userId: "user1" } } as const;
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
    expected: { status: "fulfilled", value: "heels" },
  },
  {
    fallbackToPreviousOnFailure: false,
    expected: { status: "rejected", reason: expect.any(Array) },
  },
])(
  "with fallbackToPreviousOnFailure: $fallbackToPreviousOnFailure, a failed request with a previous result is $expected.type",
  async ({ fallbackToPreviousOnFailure, expected }) => {
    const { slice, bindToStore } = createApi({
      name: "users",
      endpoints: {
        username: {
          async load(_args: { userId: string }): Promise<string> {
            throw new Error("offline");
          },
          fallbackToPreviousOnFailure,
        },
      },
    });
    const store = createStoreWith(slice);
    const { loadUsersUsername } = bindToStore(store);
    store.dispatch(
      slice.actions.dataLoaded({
        endpoint: "username",
        args: { userId: "user1" },
        data: "heels",
      }),
    );

    expect([
      await loadUsersUsername({ userId: "user1" }),
      await loadUsersUsername({ userId: "user2" }),
    ]).toEqual([expected, { status: "rejected", reason: expect.any(Array) }]);
  },
);

test("a post is kept as if it was loaded, unless it fails", async () => {
  const lastPlayer = { load: async () => "" };
  const score = {
    load: async (_args: { userId: string }) => 0,
    async post(_args: { userId: string }, { points }: { points: number }) {
      if (points === 0) {
        throw new Error("no points");
      }
      return points;
    },
    postError: (thrown: unknown) => ({
      refusedBecause: (thrown as Error).message,
    }),
    addToCache(
      writeToCache: WriteToCache,
      points: number,
      { userId }: { userId: string },
    ) {
      writeToCache(this, { userId }, points);
      writeToCache(lastPlayer, undefined, userId);
    },
  };
  const { slice, selectApiData, bindToStore } = createApi({
    name: "scores",
    endpoints: {
      score,
      lastPlayer,
    },
  });
  const store = createStoreWith(slice);
  const { postScoresScore } = bindToStore(store);

  const accepted = await postScoresScore({ userId: "user1" }, { points: 5 });
  const refused = await postScoresScore({ userId: "user2" }, { points: 0 });

  expect([
    accepted,
    refused,
    selectApiData(store.getState(), {
      endpoint: "score",
      args: { userId: "user1" },
    }),
    selectApiData(store.getState(), {
      endpoint: "score",
      args: { userId: "user2" },
    }),
    selectApiData(store.getState(), {
      endpoint: "lastPlayer",
      args: undefined,
    }),
  ]).toEqual([
    { status: "fulfilled", value: 5 },
    { status: "rejected", reason: { refusedBecause: "no points" } },
    5,
    undefined,
    "user1",
  ]);
});

test("a failed load gives the endpoint's own error, and keeps it in the store", async () => {
  type UsernameError = { offline: boolean };
  const { slice, selectRequestStatus, bindToStore } = createApi({
    name: "users",
    endpoints: {
      username: {
        async load(_args: { userId: string }): Promise<string> {
          throw new Error("offline");
        },
        loadError: (thrown: unknown): UsernameError => ({
          offline: (thrown as Error).message === "offline",
        }),
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadUsersUsername } = bindToStore(store);

  const result = await loadUsersUsername({ userId: "user1" });
  const requestStatus = selectRequestStatus(store.getState(), {
    endpoint: "username",
    args: { userId: "user1" },
    method: "get",
  });

  expect<ApiResult<string, UsernameError>>(result).toEqual({
    status: "rejected",
    reason: { offline: true },
  });
  expect(requestStatus).toEqual({
    type: "rejected",
    error: { offline: true },
    args: { userId: "user1" },
  });
});

test("extra state is changed by extraReducers, and kept when the answers are cleared", async () => {
  const loggedOut = createAction("loggedOut");
  const cleared = createAction("cleared");
  const { slice, selectAuthUser, bindToStore } = createApi({
    name: "auth",
    endpoints: { user: { load: async () => "heels" } },
    initialExtraState: { isLoggedOut: false },
    extraReducers(builder) {
      builder.addCase(cleared, clearAllReducer).addCase(loggedOut, (state) => {
        state.isLoggedOut = true;
      });
    },
  });
  const store = createStoreWith(slice);
  const { loadAuthUser } = bindToStore(store);

  await loadAuthUser();
  const state1Loaded = store.getState();
  store.dispatch(loggedOut());
  const state2LoggedOut = store.getState();
  store.dispatch(cleared());
  const state3Cleared = store.getState();

  expect(
    [state1Loaded, state2LoggedOut, state3Cleared].map((state) => ({
      isLoggedOut: state.auth.isLoggedOut,
      user: selectAuthUser(state),
    })),
  ).toEqual([
    { isLoggedOut: false, user: "heels" },
    { isLoggedOut: true, user: "heels" },
    { isLoggedOut: true, user: undefined },
  ]);
});

test("a request to any api in the store counts as in progress, whatever other apis exist", () => {
  const neverLoads = { load: () => new Promise<string>(() => {}) };
  // never added to the store:
  createApi({ name: "elsewhere", endpoints: { anything: neverLoads } });
  const roomsApi = createApi({
    name: "rooms",
    endpoints: { first: neverLoads },
  });
  const scoresApi = createApi({
    name: "scores",
    endpoints: { best: neverLoads },
  });
  const store = configureStore({
    reducer: combineSlices(roomsApi.slice, scoresApi.slice),
  });
  const { loadScoresBest } = scoresApi.bindToStore(store);

  const isInProgressBefore = selectIsAnyApiRequestInProgress(store.getState());
  loadScoresBest();
  const isInProgressAfter = selectIsAnyApiRequestInProgress(store.getState());

  expect([isInProgressBefore, isInProgressAfter]).toEqual([false, true]);
});

/**
 * an api of pictures, each kept under its id. Nothing is drawn until the test
 * says so
 */
const createPicturesApi = () => {
  const drawings: Array<PromiseWithResolvers<string>> = [];
  const api = createApi({
    name: "pictures",
    endpoints: {
      picture: {
        load(_args: { id: string; subject: object }) {
          const drawing = Promise.withResolvers<string>();
          drawings.push(drawing);
          return drawing.promise;
        },
        cacheKey: ({ id }: { id: string; subject: object }) => id,
      },
    },
  });
  return { ...api, drawings };
};

test("with a cacheKey, changing another arg loads again, giving the earlier answer until then", async () => {
  const { slice, drawings, selectPicturesPicture, bindToStore } =
    createPicturesApi();
  const store = createStoreWith(slice);
  const { loadPicturesPicture } = bindToStore(store);
  const args = { id: "picture1", subject: { colour: "red" } };
  const argsAfterEdit = { id: "picture1", subject: { colour: "blue" } };

  const firstLoad = loadPicturesPicture(args);
  drawings[0].resolve("red picture");
  await firstLoad;
  // equal args, in a new object:
  await loadPicturesPicture({ ...args });
  const drawnBeforeEdit = drawings.length;
  const secondLoad = loadPicturesPicture(argsAfterEdit);
  const givenWhileLoading = selectPicturesPicture(
    store.getState(),
    argsAfterEdit,
  );
  drawings[1].resolve("blue picture");
  await secondLoad;

  expect({
    drawnBeforeEdit,
    givenWhileLoading,
    cache: store.getState().pictures.cache,
  }).toEqual({
    drawnBeforeEdit: 1,
    givenWhileLoading: "red picture",
    cache: { picture: { picture1: "blue picture" } },
  });
});

test("with a cacheKey, an answer that arrives after newer args were asked with isn't kept", async () => {
  const { slice, drawings, bindToStore } = createPicturesApi();
  const store = createStoreWith(slice);
  const { loadPicturesPicture } = bindToStore(store);

  const olderLoad = loadPicturesPicture({
    id: "picture1",
    subject: { colour: "red" },
  });
  const newerLoad = loadPicturesPicture({
    id: "picture1",
    subject: { colour: "blue" },
  });
  drawings[1].resolve("blue picture");
  await newerLoad;
  drawings[0].resolve("red picture");

  expect<ApiResult<string>>(await olderLoad).toEqual({
    status: "fulfilled",
    value: "red picture",
  });
  expect(store.getState().pictures.cache).toEqual({
    picture: { picture1: "blue picture" },
  });
});

test("something forgotten is loaded again when next asked for", async () => {
  const { slice, drawings, selectPicturesPicture, bindToStore } =
    createPicturesApi();
  const store = createStoreWith(slice);
  const { forgetPicturesPicture, loadPicturesPicture } = bindToStore(store);
  const args = { id: "picture1", subject: { colour: "red" } };
  const firstLoad = loadPicturesPicture(args);
  drawings[0].resolve("first");
  await firstLoad;

  forgetPicturesPicture(args);
  const afterForgetting = selectPicturesPicture(store.getState(), args);
  const secondLoad = loadPicturesPicture(args);
  drawings[1].resolve("second");

  expect([afterForgetting, await secondLoad]).toEqual([
    undefined,
    { status: "fulfilled", value: "second" },
  ]);
});

test("with a cacheKey, something forgotten while it loads isn't kept", async () => {
  const { slice, drawings, bindToStore } = createPicturesApi();
  const store = createStoreWith(slice);
  const { forgetPicturesPicture, loadPicturesPicture } = bindToStore(store);
  const args = { id: "picture1", subject: { colour: "red" } };

  const load = loadPicturesPicture(args);
  forgetPicturesPicture(args);
  drawings[0].resolve("red picture");
  await load;

  expect(store.getState().pictures).toEqual({
    cache: {},
    requests: { picture: {} },
  });
});

test("data kept outside the store can be forgotten, even while it loads", async () => {
  const downloads: Array<PromiseWithResolvers<string>> = [];
  const { slice, selectSoundsSound, bindToStore } = createApi({
    name: "sounds",
    endpoints: {
      sound: {
        load(_args: { soundId: string }) {
          const download = Promise.withResolvers<string>();
          downloads.push(download);
          return download.promise;
        },
        externalCache: true,
      },
    },
  });
  const store = createStoreWith(slice);
  const { forgetSoundsSound, loadSoundsSound } = bindToStore(store);
  const args = { soundId: "jump" };

  const loadBeforeForgetting = loadSoundsSound(args);
  forgetSoundsSound(args);
  const loadAfterForgetting = loadSoundsSound(args);
  downloads[0].resolve("first download");
  await loadBeforeForgetting;
  const keptFromFirst = selectSoundsSound(store.getState(), args);
  downloads[1].resolve("second download");
  await loadAfterForgetting;
  const keptFromSecond = selectSoundsSound(store.getState(), args);
  forgetSoundsSound(args);

  expect({
    keptFromFirst,
    keptFromSecond,
    keptAfterForgettingAgain: selectSoundsSound(store.getState(), args),
  }).toEqual({
    keptFromFirst: undefined,
    keptFromSecond: "second download",
    keptAfterForgettingAgain: undefined,
  });
});

test("with a cacheKey, data kept outside the store is replaced when another arg changes", async () => {
  const { slice, selectSoundsSound, bindToStore } = createApi({
    name: "sounds",
    endpoints: {
      sound: {
        load: async ({ url }: { soundId: string; url: string }) =>
          `sound from ${url}`,
        cacheKey: ({ soundId }: { soundId: string; url: string }) => soundId,
        externalCache: true,
      },
    },
  });
  const store = createStoreWith(slice);
  const { loadSoundsSound } = bindToStore(store);

  await loadSoundsSound({ soundId: "jump", url: "url1" });
  await loadSoundsSound({ soundId: "jump", url: "url2" });

  expect(
    selectSoundsSound(store.getState(), { soundId: "jump", url: "url2" }),
  ).toBe("sound from url2");
});
