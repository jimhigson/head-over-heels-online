import { produce } from "immer";
import { expect, test } from "vitest";

import type { Disabled } from "../../../model/json/utilityJsonConfigTypes";
import type { EditorJsonItemUnion, EditorRoomItemId } from "../../editorTypes";
import { selectCurrentCommittedRoomJsonFromLevelEditorState } from "../levelEditorSelectors";
import {
  type LevelEditorState,
  setSelectedItemsActivation,
  setSelectedItemsInRoom,
} from "../levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

const stateWithItem = (item: EditorJsonItemUnion): LevelEditorState =>
  produce(editorStateWithOneRoomWithNoItems, (draft) => {
    draft.campaignInProgress.rooms[testRoomId].items["i" as EditorRoomItemId] =
      item;
  });

const setActivation = (
  item: EditorJsonItemUnion,
  disabled: Disabled,
): EditorJsonItemUnion =>
  selectCurrentCommittedRoomJsonFromLevelEditorState(
    reduceLevelEditorActions(
      stateWithItem(item),
      setSelectedItemsInRoom({
        selection: [
          { jsonItemId: "i" as EditorRoomItemId, whichEditorGhost: undefined },
        ],
      }),
      setSelectedItemsActivation({ disabled, timestamp: 0 }),
    ),
  ).items["i" as EditorRoomItemId];

test("disabling a deadlyBlock sets config.disabled", () => {
  expect(
    setActivation(
      {
        type: "deadlyBlock",
        config: { style: "toaster" },
        position: { x: 0, y: 0, z: 0 },
      },
      true,
    ),
  ).toEqual({
    type: "deadlyBlock",
    config: { style: "toaster", disabled: true },
    position: { x: 0, y: 0, z: 0 },
  });
});

test("enabling a deadlyBlock removes the disabled key (the default)", () => {
  expect(
    setActivation(
      {
        type: "deadlyBlock",
        config: { style: "toaster", disabled: true },
        position: { x: 0, y: 0, z: 0 },
      },
      false,
    ),
  ).toEqual({
    type: "deadlyBlock",
    config: { style: "toaster" },
    position: { x: 0, y: 0, z: 0 },
  });
});

const cyberman: EditorJsonItemUnion = {
  type: "monster",
  config: {
    which: "cyberman",
    disabled: false,
    movement: "towards-on-shortest-axis-xy4",
    startDirection: "towards",
  },
  position: { x: 0, y: 0, z: 0 },
};

test("waking a cyberman sets disabled to until-player-near", () => {
  expect(setActivation(cyberman, "until-player-near")).toMatchObject({
    config: { disabled: "until-player-near" },
  });
});

test("disabling a cyberman sets disabled to true", () => {
  expect(setActivation(cyberman, true)).toMatchObject({
    config: { disabled: true },
  });
});

test("disabling a charles sets disabled true", () => {
  expect(
    setActivation(
      { type: "charles", config: {}, position: { x: 0, y: 0, z: 0 } },
      true,
    ),
  ).toEqual({
    type: "charles",
    config: { disabled: true },
    position: { x: 0, y: 0, z: 0 },
  });
});

test("enabling a charles removes the disabled key (the default)", () => {
  expect(
    setActivation(
      {
        type: "charles",
        config: { disabled: true },
        position: { x: 0, y: 0, z: 0 },
      },
      false,
    ),
  ).toEqual({
    type: "charles",
    config: {},
    position: { x: 0, y: 0, z: 0 },
  });
});

test("disabling a lamp sets disabled true", () => {
  expect(
    setActivation(
      {
        type: "lamp",
        config: { direction: "towards" },
        position: { x: 0, y: 0, z: 0 },
      },
      true,
    ),
  ).toEqual({
    type: "lamp",
    config: { direction: "towards", disabled: true },
    position: { x: 0, y: 0, z: 0 },
  });
});

test("enabling a lamp removes the disabled key (the default)", () => {
  expect(
    setActivation(
      {
        type: "lamp",
        config: { direction: "towards", disabled: true },
        position: { x: 0, y: 0, z: 0 },
      },
      false,
    ),
  ).toEqual({
    type: "lamp",
    config: { direction: "towards" },
    position: { x: 0, y: 0, z: 0 },
  });
});
