import { expect, test } from "vitest";

import {
  createSerialisableErrors,
  type SerialisableError,
} from "./createSerialisableErrors";

test("lists an error and its causes, outermost first", () => {
  const innerError = new Error("offline");
  const outerError = new Error("could not load", { cause: innerError });

  expect(createSerialisableErrors(outerError)).toEqual<SerialisableError[]>([
    { message: "could not load", stack: outerError.stack },
    { message: "offline", stack: innerError.stack },
  ]);
});

test("includes a cause that is already a list of serialisable errors", () => {
  const causes: SerialisableError[] = [
    { message: "request failed", stack: "request stack" },
    { message: "offline", stack: "offline stack" },
  ];
  const outerError = new Error("could not load", { cause: causes });

  expect(createSerialisableErrors(outerError)).toEqual<SerialisableError[]>([
    { message: "could not load", stack: outerError.stack },
    ...causes,
  ]);
});
