import { describe, expect, it } from "vitest";

import { flattenFixture } from "./testHelper.js";
import { timeout } from "./timeout.js";

describe("emptyObject", { timeout }, () => {
  it("flattens type-fest's EmptyObject to an object with no fields", async () => {
    const result = await flattenFixture("emptyObject", "EmptyObjectAlias");
    expect(result).toBe("Record<string, never>");
  });

  it("flattens a pick of no fields to an object with no fields", async () => {
    const result = await flattenFixture("emptyObject", "PickedNothing");
    expect(result).toBe("Record<string, never>");
  });
});
