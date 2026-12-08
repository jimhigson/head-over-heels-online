import { expect, test } from "vitest";

import type { EditorJsonItemUnion, EditorRoomItemId } from "../editorTypes";
import { targetersOf } from "./targetersOf";

const c1 = "c1" as EditorRoomItemId;
const c2 = "c2" as EditorRoomItemId;

test("switches modifying the same can have their targets chosen together", () => {
  expect(
    targetersOf([
      {
        type: "switch",
        config: {
          initiallyOn: true,
          modifies: [{ expectType: "charles", targets: [c1] }],
        },
        position: { x: 0, y: 0, z: 0 },
      },
      {
        type: "button",
        config: { modifies: [{ expectType: "charles", targets: [c1] }] },
        position: { x: 1, y: 0, z: 0 },
      },
    ])?.type,
  ).toBe("controllers");
});

test("switches modifying different items can't have their targets chosen together", () => {
  expect(
    targetersOf([
      {
        type: "switch",
        config: {
          initiallyOn: true,
          modifies: [{ expectType: "charles", targets: [c1] }],
        },
        position: { x: 0, y: 0, z: 0 },
      },
      {
        type: "switch",
        config: {
          initiallyOn: true,
          modifies: [{ expectType: "charles", targets: [c2] }],
        },
        position: { x: 1, y: 0, z: 0 },
      },
    ]),
  ).toBeUndefined();
});

test("a switch for the user's settings has no targets to choose", () => {
  expect(
    targetersOf([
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
  ).toBeUndefined();
});

test("joysticks and switches can't have their targets chosen together", () => {
  const joystickAndSwitch: EditorJsonItemUnion[] = [
    { type: "joystick", config: {}, position: { x: 0, y: 0, z: 0 } },
    {
      type: "switch",
      config: { initiallyOn: true, modifies: [] },
      position: { x: 1, y: 0, z: 0 },
    },
  ];
  expect(targetersOf(joystickAndSwitch)).toBeUndefined();
});
