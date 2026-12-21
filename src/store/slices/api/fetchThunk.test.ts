import { beforeEach, expect, test } from "vitest";

import { resetStore } from "../../../_testUtils/initStoreForTests";
import { store } from "../../store";
import type { ApiResult } from "./apiRequestThunk";
import { usernameLoaded } from "./apiSlice";
import { type Fetchable, fetchThunk } from "./fetchThunk";

beforeEach(() => {
  resetStore();
});

test("fetches of the same thing while one is in flight share it", async () => {
  let fetchCount = 0;
  let finishFetch = () => {};
  const usernameFetchable: Fetchable<string, null | string> = {
    requestKey(userId) {
      return `username/${userId}`;
    },
    select(state, userId) {
      return state.api.usernames[userId];
    },
    fetchAndStoreThunk(userId) {
      return async (dispatch) => {
        fetchCount++;
        await new Promise<void>((resolve) => {
          finishFetch = resolve;
        });
        dispatch(usernameLoaded({ userId, username: "heels" }));
        return "heels";
      };
    },
  };

  const firstFetch = store.dispatch(fetchThunk(usernameFetchable, "user1"));
  const secondFetch = store.dispatch(fetchThunk(usernameFetchable, "user1"));
  finishFetch();

  expect<[Array<ApiResult<null | string>>, number]>([
    await Promise.all([firstFetch, secondFetch]),
    fetchCount,
  ]).toEqual([
    [
      { type: "fulfilled", data: "heels" },
      { type: "fulfilled", data: "heels" },
    ],
    1,
  ]);
});

test("something fetched this session is not fetched again", async () => {
  let fetchCount = 0;
  const usernameFetchable: Fetchable<string, null | string> = {
    requestKey(userId) {
      return `username/${userId}`;
    },
    select(state, userId) {
      return state.api.usernames[userId];
    },
    fetchAndStoreThunk(userId) {
      return async (dispatch) => {
        fetchCount++;
        dispatch(usernameLoaded({ userId, username: "head" }));
        return "head";
      };
    },
  };

  await store.dispatch(fetchThunk(usernameFetchable, "user1"));
  await store.dispatch(fetchThunk(usernameFetchable, "user1"));

  expect(fetchCount).toBe(1);
});

test("forceRefetch fetches again", async () => {
  let fetchCount = 0;
  const usernameFetchable: Fetchable<string, null | string> = {
    requestKey(userId) {
      return `username/${userId}`;
    },
    select(state, userId) {
      return state.api.usernames[userId];
    },
    fetchAndStoreThunk(userId) {
      return async (dispatch) => {
        fetchCount++;
        dispatch(
          usernameLoaded({ userId, username: `head${String(fetchCount)}` }),
        );
        return `head${String(fetchCount)}`;
      };
    },
  };

  await store.dispatch(fetchThunk(usernameFetchable, "user1"));
  const refetched = await store.dispatch(
    fetchThunk(usernameFetchable, "user1", { forceRefetch: true }),
  );

  expect<ApiResult<null | string>>(refetched).toEqual<ApiResult<null | string>>(
    { type: "fulfilled", data: "head2" },
  );
});

test("a failed fetch is tried again on the next fetch", async () => {
  let fetchCount = 0;
  const usernameFetchable: Fetchable<string, null | string> = {
    requestKey(userId) {
      return `username/${userId}`;
    },
    select(state, userId) {
      return state.api.usernames[userId];
    },
    fetchAndStoreThunk(userId) {
      return async (dispatch) => {
        fetchCount++;
        if (fetchCount === 1) {
          throw new Error("offline");
        }
        dispatch(usernameLoaded({ userId, username: "heels" }));
        return "heels";
      };
    },
  };

  const failed = await store.dispatch(fetchThunk(usernameFetchable, "user1"));
  const retried = await store.dispatch(fetchThunk(usernameFetchable, "user1"));

  expect([failed.type, retried]).toEqual([
    "rejected",
    { type: "fulfilled", data: "heels" },
  ]);
});

test("different args are fetched separately", async () => {
  const usernameFetchable: Fetchable<string, null | string> = {
    requestKey(userId) {
      return `username/${userId}`;
    },
    select(state, userId) {
      return state.api.usernames[userId];
    },
    fetchAndStoreThunk(userId) {
      return async (dispatch) => {
        const username = `name of ${userId}`;
        dispatch(usernameLoaded({ userId, username }));
        return username;
      };
    },
  };

  await store.dispatch(fetchThunk(usernameFetchable, "user1"));
  await store.dispatch(fetchThunk(usernameFetchable, "user2"));

  expect(store.getState().api.usernames).toEqual({
    user1: "name of user1",
    user2: "name of user2",
  });
});
