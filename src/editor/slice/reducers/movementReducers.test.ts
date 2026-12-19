import { produce } from "immer";
import { expect, test } from "vitest";

import type { JsonItem } from "../../../model/json/JsonItem";
import type { EditorRoomItemId } from "../../editorTypes";
import { selectCurrentCommittedRoomJsonFromLevelEditorState } from "../levelEditorSelectors";
import {
  setSelectedItemsInRoom,
  setSelectedItemsMovement,
} from "../levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

const state0MonsterAndBlock = produce(
  editorStateWithOneRoomWithNoItems,
  (draft) => {
    const { items } = draft.campaignInProgress.rooms[testRoomId];
    items["monkey" as EditorRoomItemId] = {
      type: "monkey",
      config: {
        movement: "patrol-randomly-xy4",
        direction: "towards",
        disabled: false,
      },
      position: { x: 0, y: 0, z: 0 },
    };
    items["block" as EditorRoomItemId] = {
      type: "block",
      config: { style: "artificial" },
      position: { x: 1, y: 0, z: 0 },
    };
  },
);

const state1MovementSet = reduceLevelEditorActions(
  state0MonsterAndBlock,
  setSelectedItemsInRoom({
    selection: (["monkey", "block"] as EditorRoomItemId[]).map(
      (jsonItemId) => ({ jsonItemId, whichEditorGhost: undefined }),
    ),
  }),
  setSelectedItemsMovement({
    movement: "towards-on-shortest-axis-xy4",
    timestamp: 0,
  }),
);

const setMovement =
  selectCurrentCommittedRoomJsonFromLevelEditorState(state1MovementSet).items;

test("sets the movement on a selected monster", () => {
  expect(setMovement["monkey" as EditorRoomItemId]).toEqual<JsonItem<"monkey">>(
    {
      type: "monkey",
      config: {
        movement: "towards-on-shortest-axis-xy4",
        direction: "towards",
        disabled: false,
      },
      position: { x: 0, y: 0, z: 0 },
    },
  );
});

test("leaves items without a movement in the selection untouched", () => {
  expect(setMovement["block" as EditorRoomItemId]).toEqual<JsonItem<"block">>({
    type: "block",
    config: { style: "artificial" },
    position: { x: 1, y: 0, z: 0 },
  });
});
