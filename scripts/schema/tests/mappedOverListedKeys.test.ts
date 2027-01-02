import { expect, test } from "vitest";

import { flattenFixture } from "./testHelper.js";
import { timeout } from "./timeout.js";

test(
  "a mapped type keyed by listed names keeps its properties' types",
  { timeout },
  async () => {
    const result = await flattenFixture("mappedOverListedKeys", "Test");
    expect(result).toContain("top?: number");
  },
);

test(
  "a mapped type keyed by listed names gives no property any",
  { timeout },
  async () => {
    const result = await flattenFixture("mappedOverListedKeys", "Test");
    expect(result).not.toContain("any");
  },
);
