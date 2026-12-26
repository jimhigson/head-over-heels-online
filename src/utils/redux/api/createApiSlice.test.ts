import { combineSlices } from "@reduxjs/toolkit";
import { expect, test } from "vitest";

import { createApiSlice } from "./createApiSlice";

type TestEndpoints = {
  rooms: { args: { campaign: string; room: string }; data: number };
  version: { args: undefined; data: string };
};

const { slice, selectApiData } = createApiSlice<TestEndpoints, "testApi">(
  "testApi",
  {
    rooms: { load: async () => 0 },
    version: { load: async () => "" },
  },
  () => {},
);
const reducer = combineSlices(slice);
const { dataLoaded, requestStarted, requestFulfilled } = slice.actions;
const { selectIsAnyRequestPendingAt, selectRequestStatus } = slice.selectors;

const state0Initial = reducer(undefined, { type: "init" });

test("an answer is found by equal args with their properties in another order", () => {
  const state1Loaded = reducer(
    state0Initial,
    dataLoaded({
      endpoint: "rooms",
      args: { campaign: "a", room: "b" },
      data: 3,
    }),
  );

  expect(
    selectApiData(state1Loaded, {
      endpoint: "rooms",
      args: { room: "b", campaign: "a" },
    }),
  ).toBe(3);
});

test("different args containing slashes are kept apart", () => {
  const state1Loaded = reducer(
    state0Initial,
    dataLoaded({
      endpoint: "rooms",
      args: { campaign: "a/b", room: "c" },
      data: 3,
    }),
  );

  expect(
    selectApiData(state1Loaded, {
      endpoint: "rooms",
      args: { campaign: "a", room: "b/c" },
    }),
  ).toBeUndefined();
});

test("an endpoint asked with nothing keeps its answer", () => {
  const state1Loaded = reducer(
    state0Initial,
    dataLoaded({ endpoint: "version", args: undefined, data: "v1" }),
  );

  expect(
    selectApiData(state1Loaded, { endpoint: "version", args: undefined }),
  ).toBe("v1");
});

test("statuses are kept separately for each method", () => {
  const address = { endpoint: "version", args: undefined } as const;
  const state1GetFulfilled = reducer(
    state0Initial,
    requestFulfilled({ ...address, method: "get" }),
  );
  const state2PostStarted = reducer(
    state1GetFulfilled,
    requestStarted({ ...address, method: "post" }),
  );

  expect([
    selectRequestStatus(state2PostStarted, { ...address, method: "get" }),
    selectRequestStatus(state2PostStarted, { ...address, method: "post" }),
  ]).toEqual([{ type: "fulfilled" }, { type: "pending" }]);
});

test("a pending request counts only for its own endpoint", () => {
  const state1Started = reducer(
    state0Initial,
    requestStarted({ endpoint: "version", args: undefined, method: "get" }),
  );

  expect([
    selectIsAnyRequestPendingAt(state1Started, "version"),
    selectIsAnyRequestPendingAt(state1Started, "rooms"),
  ]).toEqual([true, false]);
});
