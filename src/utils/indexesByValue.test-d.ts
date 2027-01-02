import { expectTypeOf, test } from "vitest";

import { indexesByValue } from "./indexesByValue";

test("each value of a const tuple is typed with its literal index", () => {
  expectTypeOf(indexesByValue(["left", "away", "right"])).toEqualTypeOf<{
    left: 0;
    away: 1;
    right: 2;
  }>();
});

test("a tuple held in a const keeps its literal indexes", () => {
  const directions = ["towards", "away"] as const;
  expectTypeOf(indexesByValue(directions)).toEqualTypeOf<{
    towards: 0;
    away: 1;
  }>();
});
