import {
  createSelector,
  current,
  type PayloadAction,
  type SliceCaseReducers,
} from "@reduxjs/toolkit";

import {
  type ControllerJsonItem,
  isModifierJsonItem,
  type ModifierJsonItem,
} from "../../../model/json/ControllerJsonItem";
import { getControlledItemIdsForControllerItem } from "../../../model/json/getControlledItemIdsForControllerItem";
import { emptyArray } from "../../../utils/empty";
import type {
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../../editorTypes";
import { controlsWithTargetOptions } from "../../targetsTool/controlsWithTargetOptions";
import { controlsWithTargetToggled } from "../../targetsTool/controlsWithTargetToggled";
import { defaultTargetOptions } from "../../targetsTool/defaultTargetOptions";
import { isTargetsToolTargetJsonItem } from "../../targetsTool/isTargetsToolTargetJsonItem";
import {
  isJoystickJsonItem,
  itemsListSuitableForTargetsTool,
} from "../../targetsTool/itemsListSuitableForTargetsTool";
import type { TargetingControllers } from "../../targetsTool/TargetingControllers";
import {
  type TargetOptions,
  targetOptionsInControls,
} from "../../targetsTool/targetOptionsInControls";
import { commitPendingNudgeInPlace } from "../inPlaceMutators/commitPendingNudgeInPlace";
import { editRoomWithUndoInPlace } from "../inPlaceMutators/editRoomWithUndoInPlace";
import { setToolInPlace } from "../inPlaceMutators/setToolInPlace";
import {
  selectCurrentCommittedRoomJsonFromLevelEditorState,
  selectCursorRoomIdFromLevelEditorState,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState,
} from "../levelEditorSelectors";
import type { LevelEditorState } from "../levelEditorSlice";

/**
 * the controllers' items, in their room
 */
const controllerItemsInRoom = (
  /**
   * the controllers' room
   */
  roomJson: EditorRoomJson,
  { controllerItemIds }: TargetingControllers,
): ControllerJsonItem<EditorRoomId, EditorRoomItemId>[] =>
  controllerItemIds.map(
    (controllerId) =>
      roomJson.items[controllerId] as ControllerJsonItem<
        EditorRoomId,
        EditorRoomItemId
      >,
  );

/**
 * edit the controllers' targets, as one undo step in their room
 */
const editTargetsWithUndoInPlace = (
  state: LevelEditorState,
  { roomId, controllerItemIds }: TargetingControllers,
  verb: string,
  timestamp: number,
  /**
   * makes the edit
   */
  edit: () => void,
) => {
  const roomJson = current(
    state.campaignInProgress.rooms[roomId] as EditorRoomJson,
  );
  editRoomWithUndoInPlace(
    state,
    roomId,
    {
      kind: "itemAction",
      verb,
      items: controllerItemIds.map((jsonItemId) => [
        { jsonItemId, whichEditorGhost: undefined },
        roomJson.items[jsonItemId],
      ]),
    },
    timestamp,
    edit,
  );
};

export const targetsToolReducers = {
  /**
   * choose the selected items' targets, with the targets tool
   */
  switchToTargetTool(_state) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;
    const roomJson = selectCurrentCommittedRoomJsonFromLevelEditorState(state);
    const controllerIds =
      selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState(
        state,
      );
    if (
      !itemsListSuitableForTargetsTool(
        controllerIds.map((id) => roomJson.items[id]),
      )
    ) {
      return;
    }
    setToolInPlace(state, {
      type: "targets",
      roomId: selectCursorRoomIdFromLevelEditorState(state),
      controllerItemIds: [...controllerIds],
    });
  },

  /**
   * make the controllers target the item, with the options it gets by default
   * - or stop targeting it, if they already do
   */
  toggleItemAsTargeted(
    _state,
    {
      payload: { controllers, jsonItemId, timestamp },
    }: PayloadAction<{
      /**
       * all joysticks, or all switches, buttons and timers - that target the
       * item with the same options, if at all
       */
      controllers: TargetingControllers;
      jsonItemId: EditorRoomItemId;
      timestamp: number;
    }>,
  ) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;
    // nudges come first, and may replace items:
    commitPendingNudgeInPlace(state);
    const roomJson = state.campaignInProgress.rooms[
      controllers.roomId
    ] as EditorRoomJson;
    const controllerItems = controllerItemsInRoom(roomJson, controllers);

    if (controllerItems.every(isJoystickJsonItem)) {
      // the joysticks all control the same, so the first speaks for all
      const [firstJoystick] = controllerItems;
      const controls = controlsWithTargetToggled(
        firstJoystick.config.controls,
        jsonItemId,
        roomJson,
      );
      editTargetsWithUndoInPlace(
        state,
        controllers,
        controls.includes(jsonItemId) ? "Target" : "Untarget",
        timestamp,
        () => {
          for (const joystick of controllerItems) {
            joystick.config.controls = [...controls];
          }
        },
      );
      return;
    }
    // the controllers are all joysticks, or all modifiers
    const modifiers = controllerItems as ModifierJsonItem<
      EditorRoomId,
      EditorRoomItemId
    >[];

    const targetJsonItem = roomJson.items[jsonItemId];
    if (!isTargetsToolTargetJsonItem(targetJsonItem)) {
      return;
    }
    const target = { jsonItemId, type: targetJsonItem.type };
    // the controllers all target it the same, so the first speaks for all
    const [firstController] = modifiers;
    const isTargeted =
      targetOptionsInControls(firstController.config.controls, target) !==
      undefined;
    // buttons start off, switches and timers as configured. Controllers that
    // start differently are rare - the first will do:
    const controllerStartsOn =
      firstController.type !== "button" && firstController.config.initiallyOn;
    const options =
      isTargeted ? undefined : (
        defaultTargetOptions(
          targetJsonItem,
          controllerStartsOn,
          state.campaignInProgress,
        )
      );

    editTargetsWithUndoInPlace(
      state,
      controllers,
      isTargeted ? "Untarget" : "Target",
      timestamp,
      () => {
        // each keeps what it does to its other targets:
        for (const modifier of modifiers) {
          modifier.config.controls = structuredClone(
            controlsWithTargetOptions(
              current(modifier.config.controls),
              target,
              options,
              roomJson,
              controllers.controllerItemIds,
            ),
          );
        }
      },
    );
  },

  /**
   * change what the controllers do to an item they target
   */
  changeHowTargetedItemsAreModified(
    _state,
    {
      payload: { controllers, jsonItemId, options, timestamp },
    }: PayloadAction<{
      /**
       * switches, buttons and timers that target the item with the same
       * options
       */
      controllers: TargetingControllers;
      jsonItemId: EditorRoomItemId;
      options: TargetOptions;
      timestamp: number;
    }>,
  ) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;
    // nudges come first, and may replace items:
    commitPendingNudgeInPlace(state);
    const roomJson = state.campaignInProgress.rooms[
      controllers.roomId
    ] as EditorRoomJson;
    const controllerItems = controllerItemsInRoom(roomJson, controllers);
    const targetJsonItem = roomJson.items[jsonItemId];
    if (
      !controllerItems.every(isModifierJsonItem) ||
      !isTargetsToolTargetJsonItem(targetJsonItem)
    ) {
      return;
    }
    editTargetsWithUndoInPlace(
      state,
      controllers,
      "Target options",
      timestamp,
      () => {
        // each keeps what it does to its other targets:
        for (const modifier of controllerItems) {
          modifier.config.controls = structuredClone(
            controlsWithTargetOptions(
              current(modifier.config.controls),
              { jsonItemId, type: targetJsonItem.type },
              options,
              roomJson,
              controllers.controllerItemIds,
            ),
          );
        }
      },
    );
  },
} satisfies SliceCaseReducers<LevelEditorState>;

export const targetsToolSelectors = {
  /**
   * Selects the ids of everything the current targets tool's items target.
   * Empty if using a different tool.
   */
  selectTargetsToolTargetedIds: createSelector(
    [
      (state: LevelEditorState) => state.tool,
      (state: LevelEditorState) => state.campaignInProgress.rooms,
    ],
    (tool, rooms): readonly EditorRoomItemId[] => {
      if (tool.type !== "targets") {
        return emptyArray;
      }
      const roomJson = rooms[tool.roomId] as EditorRoomJson;
      const [firstControllerId] = tool.controllerItemIds;
      // the controllers all target the same:
      return getControlledItemIdsForControllerItem(
        roomJson.items[firstControllerId] as ControllerJsonItem<
          EditorRoomId,
          EditorRoomItemId
        >,
        roomJson,
      ).toArray();
    },
  ),
};
