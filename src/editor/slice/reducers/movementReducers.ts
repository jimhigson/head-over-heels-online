import type { PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";

import type { JsonMovement } from "../../../model/json/utilityJsonConfigTypes";
import { isItemWithMovement } from "../../isItemWithMovement";
import type { LevelEditorState } from "../levelEditorSlice";
import { mutateSelectedItemsInPlace } from "./mutateSelectedItemsInPlace";

export const movementReducers = {
  /**
   * set the movement of every selected item that has one.
   */
  setSelectedItemsMovement(
    state,
    {
      payload: { movement, timestamp },
    }: PayloadAction<{
      movement: JsonMovement;
      timestamp: number;
    }>,
  ) {
    mutateSelectedItemsInPlace(
      state,
      { verb: "Movement", timestamp },
      (item) => {
        if (isItemWithMovement(item)) {
          // The menu only offers movements valid for every selected item,
          // so we know this is safe to assign:
          item.config.movement = movement;
        }
      },
    );
  },
} satisfies SliceCaseReducers<LevelEditorState>;
