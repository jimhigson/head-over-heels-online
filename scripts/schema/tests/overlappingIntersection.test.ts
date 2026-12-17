import { expect, test } from "vitest";

import { flattenFixture } from "./testHelper.js";
import { timeout } from "./timeout.js";

test(
  "an intersection gives a property both sides declare once",
  { timeout },
  async () => {
    const result = await flattenFixture("overlappingIntersection", "Test");
    expect(result.match(/\bon\??:/g)).toHaveLength(1);
  },
);

test(
  "an intersection gives a property both sides declare the type of both together",
  { timeout },
  async () => {
    const result = await flattenFixture("overlappingIntersection", "Test");
    expect(result).toContain('on: "touch"');
  },
);

test(
  "an intersection keeps the properties only one side declares",
  { timeout },
  async () => {
    const result = await flattenFixture("overlappingIntersection", "Test");
    expect(result).toContain("byType?: string[]");
  },
);
