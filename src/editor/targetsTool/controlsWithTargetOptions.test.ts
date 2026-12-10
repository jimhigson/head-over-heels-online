import { expect, test } from "vitest";

import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";
import { controlsWithTargetOptions } from "./controlsWithTargetOptions";
import type { EditorSwitchTargetModification } from "./targetOptionsInControls";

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
      config: { initiallyOn: true, controls: [] },
      position: { x: 0, y: 0, z: 0 },
    },
    [c1]: { type: "charles", config: {}, position: { x: 1, y: 0, z: 0 } },
    [c2]: { type: "charles", config: {}, position: { x: 2, y: 0, z: 0 } },
    [c3]: { type: "charles", config: {}, position: { x: 3, y: 0, z: 0 } },
    [l1]: {
      type: "lift",
      config: { top: 3, bottom: 0, direction: "up" },
      position: { x: 4, y: 0, z: 0 },
    },
  },
};

test("targeting an item with the options of an entry joins that entry", () => {
  expect<EditorSwitchTargetModification[]>(
    controlsWithTargetOptions(
      [{ expectType: "charles", itemIds: [c1], disabled: false }],
      { jsonItemId: c2, type: "charles" },
      { disabled: false },
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", itemIds: [c1, c2], disabled: false },
  ]);
});

test("targeting an item with other options gives it an entry of its own", () => {
  expect<EditorSwitchTargetModification[]>(
    controlsWithTargetOptions(
      [{ expectType: "charles", itemIds: [c1], disabled: false }],
      { jsonItemId: c2, type: "charles" },
      { disabled: true },
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", itemIds: [c1], disabled: false },
    { expectType: "charles", itemIds: [c2], disabled: true },
  ]);
});

test("untargeting an entry's only target removes the entry", () => {
  expect<EditorSwitchTargetModification[]>(
    controlsWithTargetOptions(
      [
        { expectType: "charles", itemIds: [c1], disabled: false },
        { expectType: "lift", itemIds: [l1] },
      ],
      { jsonItemId: l1, type: "lift" },
      undefined,
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", itemIds: [c1], disabled: false },
  ]);
});

test("changing the options of an item in several entries takes it out of all of them", () => {
  expect<EditorSwitchTargetModification[]>(
    controlsWithTargetOptions(
      [
        { expectType: "lift", itemIds: [l1], trueState: { top: 3 } },
        { expectType: "lift", itemIds: [l1], falseState: { top: 1 } },
      ],
      { jsonItemId: l1, type: "lift" },
      { trueState: { top: 5 }, falseState: { top: 1 } },
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    {
      expectType: "lift",
      itemIds: [l1],
      trueState: { top: 5 },
      falseState: { top: 1 },
    },
  ]);
});

test("untargeting an item from an entry for every item of its type lists the rest", () => {
  expect<EditorSwitchTargetModification[]>(
    controlsWithTargetOptions(
      [{ expectType: "charles", disabled: false }],
      { jsonItemId: c2, type: "charles" },
      undefined,
      roomJson,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "charles", itemIds: [c1, c3], disabled: false },
  ]);
});

test("an entry for every switch never comes to list the controllers themselves", () => {
  const s2 = "s2" as EditorRoomItemId;
  const roomWithTwoSwitches: EditorRoomJson = {
    ...roomJson,
    items: {
      ...roomJson.items,
      [s2]: {
        type: "switch",
        config: { initiallyOn: true, controls: [] },
        position: { x: 0, y: 1, z: 0 },
      },
    },
  };
  expect<EditorSwitchTargetModification[]>(
    controlsWithTargetOptions(
      [{ expectType: "switch", gang: true }],
      { jsonItemId: c1, type: "charles" },
      { disabled: false },
      roomWithTwoSwitches,
      [s1],
    ),
  ).toEqual<EditorSwitchTargetModification[]>([
    { expectType: "switch", gang: true },
    { expectType: "charles", itemIds: [c1], disabled: false },
  ]);
});
