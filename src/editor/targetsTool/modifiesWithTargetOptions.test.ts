import { expect, test } from "vitest";

import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";
import { modifiesWithTargetOptions } from "./modifiesWithTargetOptions";
import type { EditorSwitchTargetModification } from "./targetOptionsInModifies";

const s1 = "s1" as EditorRoomItemId;
const c1 = "c1" as EditorRoomItemId;
const c2 = "c2" as EditorRoomItemId;
const c3 = "c3" as EditorRoomItemId;
const l1 = "l1" as EditorRoomItemId;

const roomJson: EditorRoomJson = {
  planet: "blacktooth",
  color: { hue: "cyan", shade: "basic" },
  items: {
    [s1]: {
      type: "switch",
      config: { initiallyOn: true, modifies: [] },
      position: { x: 0, y: 0, z: 0 },
    },
    [c1]: { type: "charles", config: {}, position: { x: 1, y: 0, z: 0 } },
    [c2]: { type: "charles", config: {}, position: { x: 2, y: 0, z: 0 } },
    [c3]: { type: "charles", config: {}, position: { x: 3, y: 0, z: 0 } },
    [l1]: {
      type: "lift",
      config: { top: 3, bottom: 0 },
      position: { x: 4, y: 0, z: 0 },
    },
  },
};

test("targeting an item with the options of an entry joins that entry", () => {
  expect<EditorSwitchTargetModification[]>(
    modifiesWithTargetOptions(
      [{ expectType: "charles", targets: [c1], activates: true }],
      { jsonItemId: c2, type: "charles" },
      { activates: true },
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", targets: [c1, c2], activates: true },
  ]);
});

test("targeting an item with other options gives it an entry of its own", () => {
  expect<EditorSwitchTargetModification[]>(
    modifiesWithTargetOptions(
      [{ expectType: "charles", targets: [c1], activates: true }],
      { jsonItemId: c2, type: "charles" },
      { activates: false },
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", targets: [c1], activates: true },
    { expectType: "charles", targets: [c2], activates: false },
  ]);
});

test("untargeting an entry's only target removes the entry", () => {
  expect<EditorSwitchTargetModification[]>(
    modifiesWithTargetOptions(
      [
        { expectType: "charles", targets: [c1], activates: true },
        { expectType: "lift", targets: [l1] },
      ],
      { jsonItemId: l1, type: "lift" },
      undefined,
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", targets: [c1], activates: true },
  ]);
});

test("changing the options of an item in several entries takes it out of all of them", () => {
  expect<EditorSwitchTargetModification[]>(
    modifiesWithTargetOptions(
      [
        { expectType: "lift", targets: [l1], trueState: { top: 3 } },
        { expectType: "lift", targets: [l1], falseState: { top: 1 } },
      ],
      { jsonItemId: l1, type: "lift" },
      { trueState: { top: 5 }, falseState: { top: 1 } },
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    {
      expectType: "lift",
      targets: [l1],
      trueState: { top: 5 },
      falseState: { top: 1 },
    },
  ]);
});

test("untargeting an item from an entry for every item of its type lists the rest", () => {
  expect<EditorSwitchTargetModification[]>(
    modifiesWithTargetOptions(
      [{ expectType: "charles", activates: true }],
      { jsonItemId: c2, type: "charles" },
      undefined,
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", targets: [c1, c3], activates: true },
  ]);
});

test("an entry for every switch never comes to list the targeters themselves", () => {
  const s2 = "s2" as EditorRoomItemId;
  const roomWithTwoSwitches: EditorRoomJson = {
    ...roomJson,
    items: {
      ...roomJson.items,
      [s2]: {
        type: "switch",
        config: { initiallyOn: true, modifies: [] },
        position: { x: 0, y: 1, z: 0 },
      },
    },
  };
  expect<EditorSwitchTargetModification[]>(
    modifiesWithTargetOptions(
      [{ expectType: "switch", flip: true }],
      { jsonItemId: c1, type: "charles" },
      { activates: true },
      roomWithTwoSwitches,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "switch", flip: true },
    { expectType: "charles", targets: [c1], activates: true },
  ]);
});
