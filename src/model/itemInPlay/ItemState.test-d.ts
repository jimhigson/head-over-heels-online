import { expectTypeOf, test } from "vitest";

import type { ItemState } from "./ItemState";

test("blocks can stop disappearing", () => {
  expectTypeOf<null>().toExtend<
    ItemState<"block", string, string>["disappearing"]
  >();
});

test("blocks can disappear when stood on", () => {
  expectTypeOf<{ on: "stand" }>().toExtend<
    ItemState<"block", string, string>["disappearing"]
  >();
});

test("blocks can't disappear when touched", () => {
  expectTypeOf<{ on: "touch" }>().not.toExtend<
    ItemState<"block", string, string>["disappearing"]
  >();
});

test("conveyors can't disappear when touched", () => {
  expectTypeOf<{ on: "touch" }>().not.toExtend<
    ItemState<"conveyor", string, string>["disappearing"]
  >();
});

test("barriers can disappear when touched", () => {
  expectTypeOf<{ on: "touch" }>().toExtend<
    ItemState<"barrier", string, string>["disappearing"]
  >();
});

test("barriers can't disappear when stood on", () => {
  expectTypeOf<{ on: "stand" }>().not.toExtend<
    ItemState<"barrier", string, string>["disappearing"]
  >();
});

test("monsters have no disappearing state", () => {
  expectTypeOf<ItemState<"dalek", string, string>>().not.toHaveProperty(
    "disappearing",
  );
});
