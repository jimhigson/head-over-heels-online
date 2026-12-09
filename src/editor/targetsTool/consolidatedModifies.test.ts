import { expect, test } from "vitest";

import type { EditorRoomItemId } from "../editorTypes";
import { consolidatedModifies } from "./consolidatedModifies";
import type { EditorSwitchTargetModification } from "./targetOptionsInModifies";

const c1 = "c1" as EditorRoomItemId;
const c2 = "c2" as EditorRoomItemId;
const c3 = "c3" as EditorRoomItemId;
const l1 = "l1" as EditorRoomItemId;

test("merges entries doing the same to the same type into the first", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedModifies([
      { expectType: "charles", targets: [c1], activates: true },
      { expectType: "charles", targets: [c2], activates: true },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", targets: [c1, c2], activates: true },
  ]);
});

test("keeps entries doing different things apart", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedModifies([
      { expectType: "charles", targets: [c1], activates: true },
      { expectType: "charles", targets: [c2], activates: false },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", targets: [c1], activates: true },
    { expectType: "charles", targets: [c2], activates: false },
  ]);
});

test("merges back past an entry for another type", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedModifies([
      { expectType: "charles", targets: [c1], activates: true },
      { expectType: "lift", targets: [l1] },
      { expectType: "charles", targets: [c2], activates: true },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", targets: [c1, c2], activates: true },
    { expectType: "lift", targets: [l1] },
  ]);
});

test("doesn't merge back past an entry that also applies to the same item", () => {
  const modifies: EditorSwitchTargetModification[] = [
    { expectType: "charles", targets: [c1], activates: true },
    { expectType: "charles", targets: [c2], activates: false },
    { expectType: "charles", targets: [c2, c3], activates: true },
  ];
  expect<EditorSwitchTargetModification[]>(
    consolidatedModifies(modifies),
  ).toEqual<EditorSwitchTargetModification[]>(modifies);
});

test("an entry for every item of its type absorbs a matching entry", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedModifies([
      { expectType: "charles", activates: true },
      { expectType: "charles", targets: [c2], activates: true },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", activates: true },
  ]);
});

test("merging in an entry for every item of its type makes the earlier one for every item", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedModifies([
      { expectType: "charles", targets: [c1], activates: true },
      { expectType: "charles", activates: true },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", activates: true },
  ]);
});
