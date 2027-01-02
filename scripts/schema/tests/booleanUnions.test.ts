import { expect, test } from "vitest";

import { flattenFixture } from "./testHelper.js";
import { timeout } from "./timeout.js";

test(
  "booleans in a union with other members stay booleans",
  { timeout },
  async () => {
    expect(await flattenFixture("booleanUnions", "Test")).toBe(`{
  required: boolean;
  optional?: boolean;
  listed?: boolean;
  nullable: null | boolean;
  withString?: boolean | "maybe";
  onlyTrue?: true;
}`);
  },
);
