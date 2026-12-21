import { expect, test } from "vitest";

import { dataOrThrow } from "./dataOrThrow";

test("gives the data of a request that succeeded", () => {
  expect(dataOrThrow({ status: "fulfilled", value: 3 }, "no number")).toBe(3);
});

test("throws for a request that failed, with its errors as the cause", () => {
  const errors = [{ message: "offline" }];

  expect(() =>
    dataOrThrow({ status: "rejected", reason: errors }, "no number"),
  ).toThrow(new Error("no number", { cause: errors }));
});
