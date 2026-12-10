import { expect, test } from "vitest";

import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";
import { controlsWithTargetToggled } from "./controlsWithTargetToggled";

const c1 = "c1" as EditorRoomItemId;
const c2 = "c2" as EditorRoomItemId;
const h1 = "h1" as EditorRoomItemId;

const roomJson: EditorRoomJson = {
  planet: "blacktooth",
  color: { hue: "cyan", shade: "basic" },
  items: {
    [c1]: { type: "charles", config: {}, position: { x: 1, y: 0, z: 0 } },
    [c2]: { type: "charles", config: {}, position: { x: 2, y: 0, z: 0 } },
  },
};

test("adds an item not controlled", () => {
  expect<EditorRoomItemId[]>(
    controlsWithTargetToggled([c1], h1, roomJson),
  ).toEqual<EditorRoomItemId[]>([c1, h1]);
});

test("takes away an item controlled", () => {
  expect<EditorRoomItemId[]>(
    controlsWithTargetToggled([c1, c2], c1, roomJson),
  ).toEqual<EditorRoomItemId[]>([c2]);
});

test("without controls, every charles in the room is listed with the change", () => {
  expect<EditorRoomItemId[]>(
    controlsWithTargetToggled(undefined, c2, roomJson),
  ).toEqual<EditorRoomItemId[]>([c1]);
});
