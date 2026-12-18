import { describe, expect, it } from "vitest";

import { flattenFixture } from "./testHelper.js";
import { timeout } from "./timeout.js";

describe("optionalProperties", () => {
  it(
    "should handle objects with optional properties",
    { timeout },
    async () => {
      const result = await flattenFixture("optionalProperties", "Config");

      // Check the entire normalized output
      const expected = `{
  name: string;
  value?: number;
  description?: string;
  enabled?: boolean;
}`;

      expect(result).toBe(expected);
    },
  );
});
