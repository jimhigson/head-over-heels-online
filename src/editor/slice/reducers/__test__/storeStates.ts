import { produce } from "immer";

import { rotatingSceneryWallTiles } from "../../../../model/inPlaceMutators/rotatingSceneryWallTiles";
import { nowhereRoomId } from "../../../../model/json/ItemConfigMap";
import { campaignFormatVersion } from "../../../../model/modelTypes";
import type { EditorThunk } from "../../../../store/store";
import type { EditorRoomId, EditorRoomItemId } from "../../../editorTypes";
import type { Tool } from "../../../RoomEditingArea/interactivity/Tool";
import { initialLevelEditorSliceState } from "../../initialLevelEditorSliceState";
import {
  levelEditorSlice,
  type LevelEditorSliceAction,
  type LevelEditorState,
} from "../../levelEditorSlice";
import { openRoomDefaults, type OpenRoomId } from "../../OpenRoom";
import type { TabGroupId, TabId } from "../../PaneLayout";

export const doorItemToolWithAutoAddRooms: Tool = {
  type: "item",
  items: [
    {
      type: "door",
      config: { toRoom: "+", direction: "towards" },
    },
  ],
};
export const doorItemToolWithoutAutoAddRooms: Tool = {
  type: "item",
  items: [
    {
      type: "door",
      config: { toRoom: nowhereRoomId, direction: "towards" },
    },
  ],
};

export const testRoomId = "testRoomId" as EditorRoomId;
export const wallItemId = "testWall" as EditorRoomItemId;

/**
 * the open room the test states show in their one tab
 */
export const testOpenRoomId = "openRoom-test" as OpenRoomId;
const testTabId = "tab-test" as TabId;
export const testTabGroupId = "tabGroup-test" as TabGroupId;

export const editorStateWithOneRoomWithNoItems: LevelEditorState = {
  ...initialLevelEditorSliceState,
  selectedRoomIds: [testRoomId],
  dialogOpenRoomIds: [],
  layout: {
    rootId: testTabGroupId,
    nodes: {
      [testTabGroupId]: {
        type: "tabGroup",
        id: testTabGroupId,
        children: [testTabId],
        frontTabId: testTabId,
      },
      [testTabId]: {
        type: "tab",
        id: testTabId,
        isPreview: false,
        children: [testOpenRoomId],
      },
      [testOpenRoomId]: {
        ...openRoomDefaults,
        id: testOpenRoomId,
        roomId: testRoomId,
        subRoomId: "*",
        editable: true,
      },
    },
  },
  focusedTabGroupId: testTabGroupId,
  campaignInProgress: {
    formatVersion: campaignFormatVersion,
    // as if loaded from the db, although this fake campaign is only local:
    locator: {
      type: "db",
      campaignName: "testCampaign",
      userId: "testUserId",
      version: 0,
    },
    rooms: {
      [testRoomId]: {
        planet: "blacktooth",
        color: { hue: "cyan", shade: "basic" },
        items: {},
        //size: { x: 5, y: 5 },
      },
    },
  },
};

export const editorStateWithOneRoomWithOneAwayWall: LevelEditorState = produce(
  editorStateWithOneRoomWithNoItems,
  (draftState) => {
    draftState.campaignInProgress.rooms[testRoomId].items[wallItemId] = {
      type: "wall",
      config: {
        direction: "away",
        tiles: rotatingSceneryWallTiles("blacktooth", 5),
      },
      position: { x: 0, y: 5, z: 0 },
    };
  },
);

export type ReducibleAction = EditorThunk | LevelEditorSliceAction;

/** convenience to apply any number of actions or thunks in sequence */
export const reduceLevelEditorActions = (
  state: LevelEditorState,
  ...actions: ReducibleAction[]
): LevelEditorState => {
  return actions.reduce((state, action) => {
    if (typeof action !== "function") {
      return levelEditorSlice.reducer(state, action);
    }

    let current = state;
    const getState = () => ({ levelEditor: current });
    // thunks may dispatch further thunks:
    const dispatch = (dispatched: ReducibleAction) => {
      if (typeof dispatched === "function") {
        (
          dispatched as (
            dispatch: (a: ReducibleAction) => void,
            getState: () => { levelEditor: LevelEditorState },
          ) => void
        )(dispatch, getState);
      } else {
        current = levelEditorSlice.reducer(current, dispatched);
      }
    };
    dispatch(action);
    return current;
  }, state);
};
