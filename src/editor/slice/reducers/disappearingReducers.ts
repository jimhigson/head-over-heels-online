import type { PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";

import type { Disappear } from "../../../model/Disappear";
import {
  isDisappearable,
  setItemDisappearingInPlace,
} from "../../itemDisappearing";
import type { LevelEditorState } from "../levelEditorSlice";
import { clearContextMenuXyInPlace } from "./contextMenuReducers";
import { mutateSelectedItemsInPlace } from "./mutateSelectedItemsInPlace";

export const disappearingReducers = {
  /** give every selected item the same `disappearing`, or remove it */
  setSelectedItemsDisappearing(
    state,
    {
      payload: { disappearing, timestamp },
    }: PayloadAction<{
      disappearing: Pick<Disappear, "on"> | undefined;
      timestamp: number;
    }>,
  ) {
    mutateSelectedItemsInPlace(
      state,
      { verb: "Disappearing", timestamp },
      (item) => {
        if (isDisappearable(item)) {
          setItemDisappearingInPlace(item, disappearing);
        }
      },
    );
    clearContextMenuXyInPlace(state);
  },
} satisfies SliceCaseReducers<LevelEditorState>;
