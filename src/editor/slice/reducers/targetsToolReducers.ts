import {
  createSelector,
  current,
  type PayloadAction,
  type SliceCaseReducers,
} from "@reduxjs/toolkit";

import { getControlTargetJsonItemsInRoom } from "../../../model/json/getControlTargetJsonItemsInRoom";
import type { EditorRoomItemId, EditorRoomJson } from "../../editorTypes";
import type { TargetsTool } from "../../RoomEditingArea/interactivity/Tool";
import { controlsWithTargetToggled } from "../../targetsTool/controlsWithTargetToggled";
import { defaultTargetOptions } from "../../targetsTool/defaultTargetOptions";
import { modifiesWithTargetOptions } from "../../targetsTool/modifiesWithTargetOptions";
import { type Targeters, targetersOf } from "../../targetsTool/targetersOf";
import { isTargetsToolTargetJsonItem } from "../../targetsTool/targetOptionSettings";
import {
  type TargetOptions,
  targetOptionsInModifies,
} from "../../targetsTool/targetOptionsInModifies";
import type { TargetsToolTargeting } from "../../targetsTool/TargetsToolTargeting";
import { commitPendingNudgeInPlace } from "../inPlaceMutators/commitPendingNudgeInPlace";
import { setToolInPlace } from "../inPlaceMutators/setToolInPlace";
import {
  selectCurrentCommittedRoomJsonFromLevelEditorState,
  selectCursorRoomIdFromLevelEditorState,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState,
} from "../levelEditorSelectors";
import type { LevelEditorState } from "../levelEditorSlice";
import { pushUndoForRoomInPlace } from "./undoReducers";

/**
 * the tool's targeters, which stay targetable together while it is the tool
 */
const targetersOfTool = (
  roomJson: EditorRoomJson,
  { targeterIds }: TargetsTool,
): Targeters => {
  const maybeTargeters = targetersOf(
    targeterIds.map((targeterId) => roomJson.items[targeterId]),
  );
  if (import.meta.env.DEV && maybeTargeters === undefined) {
    throw new Error(
      `the targets tool's targeters ${targeterIds.join(", ")} can't have their targets chosen together`,
    );
  }
  return maybeTargeters!;
};

/**
 * the tool's room and targeters, as drafts to change - after committing any
 * nudges, which come first and may replace items
 */
const toolDraftsInPlace = (state: LevelEditorState, tool: TargetsTool) => {
  commitPendingNudgeInPlace(state);
  const roomJson = state.campaignInProgress.rooms[
    tool.roomId
  ] as EditorRoomJson;
  return { roomJson, targeters: targetersOfTool(roomJson, tool) };
};

const pushTargetsUndoInPlace = (
  state: LevelEditorState,
  tool: TargetsTool,
  verb: string,
  timestamp: number,
) => {
  const roomJson = current(
    state.campaignInProgress.rooms[tool.roomId] as EditorRoomJson,
  );
  pushUndoForRoomInPlace(
    state,
    tool.roomId,
    {
      kind: "itemAction",
      verb,
      items: tool.targeterIds.map((jsonItemId) => [
        { jsonItemId, whichEditorGhost: undefined },
        roomJson.items[jsonItemId],
      ]),
    },
    timestamp,
  );
};

export const targetsToolReducers = {
  /**
   * choose the selected items' targets, with the targets tool
   */
  editTargetsOfSelectedItems(_state) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;
    const roomJson = selectCurrentCommittedRoomJsonFromLevelEditorState(state);
    const targeterIds =
      selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState(
        state,
      );
    if (
      targetersOf(targeterIds.map((id) => roomJson.items[id])) === undefined
    ) {
      return;
    }
    setToolInPlace(state, {
      type: "targets",
      roomId: selectCursorRoomIdFromLevelEditorState(state),
      targeterIds: [...targeterIds],
    });
  },

  /**
   * make the targets tool's targeters target the item, with the options it
   * gets by default - or stop targeting it, if they already do
   */
  toggleTargetOfTargeters(
    _state,
    {
      payload: { jsonItemId, timestamp },
    }: PayloadAction<{ jsonItemId: EditorRoomItemId; timestamp: number }>,
  ) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;
    const { tool } = state;
    if (tool.type !== "targets") {
      return;
    }
    const { roomJson, targeters } = toolDraftsInPlace(state, tool);

    if (targeters.type === "joysticks") {
      const controls = controlsWithTargetToggled(
        targeters.controls,
        jsonItemId,
        roomJson,
      );
      pushTargetsUndoInPlace(
        state,
        tool,
        controls.includes(jsonItemId) ? "Target" : "Untarget",
        timestamp,
      );
      for (const joystick of targeters.targeters) {
        joystick.config.controls = [...controls];
      }
      return;
    }

    const targetJsonItem = roomJson.items[jsonItemId];
    if (!isTargetsToolTargetJsonItem(targetJsonItem)) {
      return;
    }
    const target = { jsonItemId, type: targetJsonItem.type };
    const isTargeted =
      targetOptionsInModifies(targeters.modifies, target) !== undefined;
    const [firstTargeter] = targeters.targeters;
    // buttons start off, switches and timers as configured. Targeters that
    // start differently are rare - the first will do:
    const targeterStartsOn =
      firstTargeter.type !== "button" && firstTargeter.config.initiallyOn;

    const modifies = modifiesWithTargetOptions(
      current(targeters.modifies),
      target,
      isTargeted ? undefined : (
        defaultTargetOptions(targetJsonItem, targeterStartsOn)
      ),
      roomJson,
      tool.targeterIds,
    );
    pushTargetsUndoInPlace(
      state,
      tool,
      isTargeted ? "Untarget" : "Target",
      timestamp,
    );
    for (const controller of targeters.targeters) {
      controller.config.modifies = structuredClone(modifies);
    }
  },

  /**
   * change what the targets tool's targeters do to an item they target
   */
  setTargetOptionsOfTargeters(
    _state,
    {
      payload: { jsonItemId, options, timestamp },
    }: PayloadAction<{
      jsonItemId: EditorRoomItemId;
      options: TargetOptions;
      timestamp: number;
    }>,
  ) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;
    const { tool } = state;
    if (tool.type !== "targets") {
      return;
    }
    const { roomJson, targeters } = toolDraftsInPlace(state, tool);
    const targetJsonItem = roomJson.items[jsonItemId];
    if (
      targeters.type !== "controllers" ||
      !isTargetsToolTargetJsonItem(targetJsonItem)
    ) {
      return;
    }
    const modifies = modifiesWithTargetOptions(
      current(targeters.modifies),
      { jsonItemId, type: targetJsonItem.type },
      options,
      roomJson,
      tool.targeterIds,
    );
    pushTargetsUndoInPlace(state, tool, "Target options", timestamp);
    for (const controller of targeters.targeters) {
      controller.config.modifies = structuredClone(modifies);
    }
  },
} satisfies SliceCaseReducers<LevelEditorState>;

export const targetsToolSelectors = {
  /**
   * undefined unless the targets tool is the tool
   */
  selectTargetsToolTargeting: createSelector(
    [
      (state: LevelEditorState) => state.tool,
      (state: LevelEditorState) => state.campaignInProgress.rooms,
    ],
    (tool, rooms): TargetsToolTargeting | undefined => {
      if (tool.type !== "targets") {
        return undefined;
      }
      const roomJson = rooms[tool.roomId] as EditorRoomJson;
      const targeters = targetersOfTool(roomJson, tool);
      const [firstTargeter] = targeters.targeters;
      return {
        roomId: tool.roomId,
        roomJson,
        targeters,
        targetersType: targeters.type,
        targeterIds: new Set(tool.targeterIds),
        targetedIds: new Set(
          getControlTargetJsonItemsInRoom(firstTargeter, roomJson),
        ),
      };
    },
  ),
};
