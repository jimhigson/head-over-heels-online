import { expect, test } from "vitest";

import { plural } from "./plural";

test.for([
  ["block", "blocks"],
  ["switch", "switches"],
  ["box", "boxes"],
  ["brush", "brushes"],
  ["hushPuppy", "hushPuppies"],
  ["key", "keys"],
  ["spikes", "spikes"],
])("plural of %s is %s", ([noun, expected]) => {
  expect<string>(plural(noun)).toBe<string>(expected);
});
