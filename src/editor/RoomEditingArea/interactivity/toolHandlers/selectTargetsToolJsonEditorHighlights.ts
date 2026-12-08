import { createSelector } from "@reduxjs/toolkit";

import { emptyArray } from "../../../../utils/empty";
import type { JsonEditorHighlight } from "../../../JsonRoomEditor/JsonEditorHighlight";
import {
  selectCursorRoomId,
  selectTargetsToolTargeting,
} from "../../../slice/levelEditorSlice";

/**
 * the targets tool's targeters and targets, marked as such while their room is
 * the cursor room
 */
export const selectTargetsToolJsonEditorHighlights = createSelector(
  [selectTargetsToolTargeting, selectCursorRoomId],
  (maybeTargetsToolTargeting, cursorRoomId): readonly JsonEditorHighlight[] => {
    if (import.meta.env.DEV && maybeTargetsToolTargeting === undefined) {
      throw new Error(
        "targets tool highlights were selected while not using the targets tool",
      );
    }
    const { roomId, targeterIds, targetedIds } = maybeTargetsToolTargeting!;
    if (roomId !== cursorRoomId) {
      return emptyArray;
    }
    return [
      ...targeterIds.values().map((jsonItemId): JsonEditorHighlight => ({
        jsonItemId,
        type: "targeter",
      })),
      ...targetedIds.values().map((jsonItemId): JsonEditorHighlight => ({
        jsonItemId,
        type: "targeted",
      })),
    ];
  },
);
