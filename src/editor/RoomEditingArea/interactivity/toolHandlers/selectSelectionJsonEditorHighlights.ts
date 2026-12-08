import { createSelector } from "@reduxjs/toolkit";

import type { JsonEditorHighlight } from "../../../JsonRoomEditor/JsonEditorHighlight";
import { selectCursorRoomSelectionJsonItemIdsIncludingEditorGhostOwners } from "../../../slice/levelEditorSlice";

/**
 * the cursor room's selected items, marked as selected
 */
export const selectSelectionJsonEditorHighlights = createSelector(
  [selectCursorRoomSelectionJsonItemIdsIncludingEditorGhostOwners],
  (selectedJsonItemIds): readonly JsonEditorHighlight[] =>
    selectedJsonItemIds.map((jsonItemId) => ({ jsonItemId, type: "selected" })),
);
