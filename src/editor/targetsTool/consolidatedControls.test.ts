import { expect, test } from "vitest";

import type { EditorRoomItemId } from "../editorTypes";
import { consolidatedControls } from "./consolidatedControls";
import type { EditorSwitchTargetModification } from "./targetOptionsInControls";

const c1 = "c1" as EditorRoomItemId;
const c2 = "c2" as EditorRoomItemId;
const c3 = "c3" as EditorRoomItemId;
const l1 = "l1" as EditorRoomItemId;

test("merges entries doing the same to the same type into the first", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedControls([
      { expectType: "charles", itemIds: [c1], disabled: false },
      { expectType: "charles", itemIds: [c2], disabled: false },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", itemIds: [c1, c2], disabled: false },
  ]);
});

test("keeps entries doing different things apart", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedControls([
      { expectType: "charles", itemIds: [c1], disabled: false },
      { expectType: "charles", itemIds: [c2], disabled: true },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", itemIds: [c1], disabled: false },
    { expectType: "charles", itemIds: [c2], disabled: true },
  ]);
});

test("merges back past an entry for another type", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedControls([
      { expectType: "charles", itemIds: [c1], disabled: false },
      { expectType: "lift", itemIds: [l1] },
      { expectType: "charles", itemIds: [c2], disabled: false },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", itemIds: [c1, c2], disabled: false },
    { expectType: "lift", itemIds: [l1] },
  ]);
});

test("doesn't merge back past an entry that also applies to the same item", () => {
  const controls: EditorSwitchTargetModification[] = [
    { expectType: "charles", itemIds: [c1], disabled: false },
    { expectType: "charles", itemIds: [c2], disabled: true },
    { expectType: "charles", itemIds: [c2, c3], disabled: false },
  ];
  expect<EditorSwitchTargetModification[]>(
    consolidatedControls(controls),
  ).toEqual<EditorSwitchTargetModification[]>(controls);
});

test("an entry for every item of its type absorbs a matching entry", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedControls([
      { expectType: "charles", disabled: false },
      { expectType: "charles", itemIds: [c2], disabled: false },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", disabled: false },
  ]);
});

test("merging in an entry for every item of its type makes the earlier one for every item", () => {
  expect<EditorSwitchTargetModification[]>(
    consolidatedControls([
      { expectType: "charles", itemIds: [c1], disabled: false },
      { expectType: "charles", disabled: false },
    ]),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", disabled: false },
  ]);
});
