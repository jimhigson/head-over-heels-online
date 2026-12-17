import { expect, test } from "vitest";

import { indexesByValue } from "./indexesByValue";

test("each value is keyed to its index in the tuple", () => {
  expect(indexesByValue(["left", "away", "right"])).toEqual({
    left: 0,
    away: 1,
    right: 2,
  });
});
