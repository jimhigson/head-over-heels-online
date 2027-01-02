import type { PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";

import type { DirectionXyz8 } from "../../../utils/vectors/vectors";
import {
  isDirectionalItem,
  setItemDirectionInPlace,
} from "../../itemDirection";
import type { LevelEditorState } from "../levelEditorSlice";
import { mutateSelectedItemsInPlace } from "./mutateSelectedItemsInPlace";

export const directionReducers = {
  /**
   * set the config.direction of every selected item that has an editable one
   */
  setSelectedItemsDirection(
    state,
    {
      payload: { direction, timestamp },
    }: PayloadAction<{ direction: DirectionXyz8; timestamp: number }>,
  ) {
    mutateSelectedItemsInPlace(
      state,
      { verb: "Direction", timestamp },
      (item) => {
        if (isDirectionalItem(item)) {
          setItemDirectionInPlace(item, direction);
        }
      },
    );
  },
} satisfies SliceCaseReducers<LevelEditorState>;
