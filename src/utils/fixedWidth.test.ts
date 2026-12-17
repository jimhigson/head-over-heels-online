import { expect, test } from "vitest";

import { fixedWidth } from "./fixedWidth";

test("a space becomes an em space", () => {
  expect(fixedWidth("back forth")).toBe("back forth");
});

test("narrow punctuation becomes its full-width form", () => {
  expect(fixedWidth(`!"$',-./:;?\\`)).toBe("！＂＄＇，－．／：；？＼");
});

test("letters and digits are left as they are", () => {
  expect(fixedWidth("Room9")).toBe("Room9");
});
