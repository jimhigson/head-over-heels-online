import { expectTypeOf, test } from "vitest";

import type { ItemState } from "./ItemState";

test("blocks, barriers and conveyors are disappearing, or not", () => {
  expectTypeOf<
    ItemState<"barrier" | "block" | "conveyor", string, string>["disappearing"]
  >().toEqualTypeOf<boolean>();
});

test("pickups and fired doughnuts, which always disappear, have no disappearing state", () => {
  expectTypeOf<
    ItemState<"firedDoughnut" | "pickup", string, string>
  >().not.toHaveProperty("disappearing");
});

test("monsters have no disappearing state", () => {
  expectTypeOf<ItemState<"dalek", string, string>>().not.toHaveProperty(
    "disappearing",
  );
});
