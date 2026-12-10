import type { PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";

import type { Disabled } from "../../../model/json/utilityJsonConfigTypes";
import { isDisableable, setItemActivationInPlace } from "../../itemActivation";
import type { LevelEditorState } from "../levelEditorSlice";
import { mutateSelectedItemsInPlace } from "./mutateSelectedItemsInPlace";

export const itemActivationReducers = {
  /** give all selected items the same `disabled` value (enable/disable) */
  setSelectedItemsActivation(
    state,
    {
      payload: { disabled, timestamp },
    }: PayloadAction<{ disabled: Disabled; timestamp: number }>,
  ) {
    mutateSelectedItemsInPlace(
      state,
      { verb: "Disabled", timestamp },
      (item) => {
        if (isDisableable(item)) {
          setItemActivationInPlace(item, disabled);
        }
      },
    );
  },
} satisfies SliceCaseReducers<LevelEditorState>;
