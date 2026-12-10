import { expect, test } from "vitest";

import type { EditorJsonItemUnion, EditorRoomItemId } from "../editorTypes";
import { itemsListSuitableForTargetsTool } from "./itemsListSuitableForTargetsTool";

const c1 = "c1" as EditorRoomItemId;
const c2 = "c2" as EditorRoomItemId;

test("switches modifying the same can have their targets chosen together", () => {
  expect(
    itemsListSuitableForTargetsTool([
      {
        type: "switch",
        config: {
          initiallyOn: true,
          controls: [{ expectType: "charles", itemIds: [c1] }],
        },
        position: { x: 0, y: 0, z: 0 },
      },
      {
        type: "button",
        config: { controls: [{ expectType: "charles", itemIds: [c1] }] },
        position: { x: 1, y: 0, z: 0 },
      },
    ]),
  ).toBe(true);
});

test("switches modifying different items can't have their targets chosen together", () => {
  expect(
    itemsListSuitableForTargetsTool([
      {
        type: "switch",
        config: {
          initiallyOn: true,
          controls: [{ expectType: "charles", itemIds: [c1] }],
        },
        position: { x: 0, y: 0, z: 0 },
      },
      {
        type: "switch",
        config: {
          initiallyOn: true,
          controls: [{ expectType: "charles", itemIds: [c2] }],
        },
        position: { x: 1, y: 0, z: 0 },
      },
    ]),
  ).toBe(false);
});

test("a switch for the user's settings has no targets to choose", () => {
  expect(
    itemsListSuitableForTargetsTool([
      {
        type: "switch",
        config: {
          type: "in-store",
          initiallyOn: true,
          path: "displaySettings.crtFilter",
        },
        position: { x: 0, y: 0, z: 0 },
      },
    ]),
  ).toBe(false);
});

test("joysticks and switches can't have their targets chosen together", () => {
  const joystickAndSwitch: EditorJsonItemUnion[] = [
    { type: "joystick", config: {}, position: { x: 0, y: 0, z: 0 } },
    {
      type: "switch",
      config: { initiallyOn: true, controls: [] },
      position: { x: 1, y: 0, z: 0 },
    },
  ];
  expect(itemsListSuitableForTargetsTool(joystickAndSwitch)).toBe(false);
});
