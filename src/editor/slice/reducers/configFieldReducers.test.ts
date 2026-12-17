import { produce } from "immer";
import { expect, test } from "vitest";

import type { JsonItem } from "../../../model/json/JsonItem";
import type { EditorRoomId, EditorRoomItemId } from "../../editorTypes";
import { selectCurrentCommittedRoomJsonFromLevelEditorState } from "../levelEditorSelectors";
import {
  setSelectedItemsConfigField,
  setSelectedItemsInRoom,
} from "../levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

test("sets the locomotion of a selected monster", () => {
  const state0Monkey = produce(editorStateWithOneRoomWithNoItems, (draft) => {
    draft.campaignInProgress.rooms[testRoomId].items[
      "monkey" as EditorRoomItemId
    ] = {
      type: "monkey",
      config: { locomotion: "patrol-randomly-xy4", direction: "towards" },
      position: { x: 0, y: 0, z: 0 },
    };
  });
  const state1AfterSetting = reduceLevelEditorActions(
    state0Monkey,
    setSelectedItemsInRoom({
      selection: [
        {
          jsonItemId: "monkey" as EditorRoomItemId,
          whichEditorGhost: undefined,
        },
      ],
    }),
    setSelectedItemsConfigField({
      field: "locomotion",
      value: "towards-on-shortest-axis-xy4",
      timestamp: 0,
    }),
  );

  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterSetting)
      .items["monkey" as EditorRoomItemId],
  ).toEqual<JsonItem<"monkey">>({
    type: "monkey",
    config: {
      locomotion: "towards-on-shortest-axis-xy4",
      direction: "towards",
    },
    position: { x: 0, y: 0, z: 0 },
  });
});

test("waking a cyberman when the player is near sets wakesOn", () => {
  const state0Cyberman = produce(editorStateWithOneRoomWithNoItems, (draft) => {
    draft.campaignInProgress.rooms[testRoomId].items[
      "cyberman" as EditorRoomItemId
    ] = {
      type: "cyberman",
      config: {
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "towards",
      },
      position: { x: 0, y: 0, z: 0 },
    };
  });
  const state1AfterSetting = reduceLevelEditorActions(
    state0Cyberman,
    setSelectedItemsInRoom({
      selection: [
        {
          jsonItemId: "cyberman" as EditorRoomItemId,
          whichEditorGhost: undefined,
        },
      ],
    }),
    setSelectedItemsConfigField({
      field: "wakesOn",
      value: "player-near",
      timestamp: 0,
    }),
  );

  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterSetting)
      .items["cyberman" as EditorRoomItemId].config,
  ).toEqual<JsonItem<"cyberman">["config"]>({
    locomotion: "towards-on-shortest-axis-xy4",
    direction: "towards",
    wakesOn: "player-near",
  });
});

test("false leaves out a boolean field that left out means false", () => {
  const state0DisabledLamp = produce(
    editorStateWithOneRoomWithNoItems,
    (draft) => {
      draft.campaignInProgress.rooms[testRoomId].items[
        "lamp" as EditorRoomItemId
      ] = {
        type: "lamp",
        config: { direction: "towards", disabled: true },
        position: { x: 0, y: 0, z: 0 },
      };
    },
  );
  const state1AfterSetting = reduceLevelEditorActions(
    state0DisabledLamp,
    setSelectedItemsInRoom({
      selection: [
        { jsonItemId: "lamp" as EditorRoomItemId, whichEditorGhost: undefined },
      ],
    }),
    setSelectedItemsConfigField({
      field: "disabled",
      value: false,
      timestamp: 0,
    }),
  );

  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterSetting)
      .items["lamp" as EditorRoomItemId].config,
  ).toEqual<JsonItem<"lamp">["config"]>({ direction: "towards" });
});

test("false is kept in a boolean field that can't be left out", () => {
  const state0SwitchOn = produce(editorStateWithOneRoomWithNoItems, (draft) => {
    draft.campaignInProgress.rooms[testRoomId].items[
      "switch" as EditorRoomItemId
    ] = {
      type: "switch",
      config: { initiallyOn: true, controls: [] },
      position: { x: 0, y: 0, z: 0 },
    };
  });
  const state1AfterSetting = reduceLevelEditorActions(
    state0SwitchOn,
    setSelectedItemsInRoom({
      selection: [
        {
          jsonItemId: "switch" as EditorRoomItemId,
          whichEditorGhost: undefined,
        },
      ],
    }),
    setSelectedItemsConfigField({
      field: "initiallyOn",
      value: false,
      timestamp: 0,
    }),
  );

  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterSetting)
      .items["switch" as EditorRoomItemId].config,
  ).toEqual<JsonItem<"switch">["config"]>({
    initiallyOn: false,
    controls: [],
  });
});

test("undefined leaves out a field that can be left out", () => {
  const state0LockedTeleporter = produce(
    editorStateWithOneRoomWithNoItems,
    (draft) => {
      draft.campaignInProgress.rooms[testRoomId].items[
        "teleporter" as EditorRoomItemId
      ] = {
        type: "teleporter",
        config: {
          toRoom: "elsewhere" as EditorRoomId,
          disabledUntilPlanetLiberated: "egyptus",
        },
        position: { x: 0, y: 0, z: 0 },
      };
    },
  );
  const state1AfterSetting = reduceLevelEditorActions(
    state0LockedTeleporter,
    setSelectedItemsInRoom({
      selection: [
        {
          jsonItemId: "teleporter" as EditorRoomItemId,
          whichEditorGhost: undefined,
        },
      ],
    }),
    setSelectedItemsConfigField({
      field: "disabledUntilPlanetLiberated",
      value: undefined,
      timestamp: 0,
    }),
  );

  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterSetting)
      .items["teleporter" as EditorRoomItemId].config,
  ).toEqual<JsonItem<"teleporter", EditorRoomId>["config"]>({
    toRoom: "elsewhere" as EditorRoomId,
  });
});
