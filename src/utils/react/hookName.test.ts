import { expect, test } from "vitest";

import { hookName } from "./hookName";

test("capitalises only the first letter of the name", () => {
  const expected = "useLatestCampaignVersion" as const;

  expect<
    // testing the type gets converted too:
    typeof expected
  >(hookName("latestCampaignVersion")).toBe(expected);
});
