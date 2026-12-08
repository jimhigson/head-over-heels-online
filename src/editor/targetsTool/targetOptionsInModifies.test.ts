import { expect, test } from "vitest";

import type { EditorRoomItemId } from "../editorTypes";
import {
  type TargetOptions,
  targetOptionsInModifies,
} from "./targetOptionsInModifies";

const l1 = "l1" as EditorRoomItemId;
const l2 = "l2" as EditorRoomItemId;

test("an item no entry targets has no options", () => {
  expect(
    targetOptionsInModifies([{ expectType: "lift", targets: [l2] }], {
      jsonItemId: l1,
      type: "lift",
    }),
  ).toBeUndefined();
});

test("an entry for every item of a type targets an item of that type", () => {
  expect<TargetOptions | undefined>(
    targetOptionsInModifies([{ expectType: "lift", trueState: { top: 2 } }], {
      jsonItemId: l1,
      type: "lift",
    }),
  ).toEqual<TargetOptions>({ trueState: { top: 2 } });
});

test("options from several entries combine, the later on top, states field by field", () => {
  expect<TargetOptions | undefined>(
    targetOptionsInModifies(
      [
        { expectType: "lift", targets: [l1], trueState: { top: 2, bottom: 0 } },
        { expectType: "lift", targets: [l1, l2], trueState: { top: 4 } },
      ],
      { jsonItemId: l1, type: "lift" },
    ),
  ).toEqual<TargetOptions>({ trueState: { top: 4, bottom: 0 } });
});
