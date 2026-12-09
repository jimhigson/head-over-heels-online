import type { PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";

import type { LevelEditorState } from "../levelEditorSlice";
import { mutateSelectedItemsInPlace } from "./mutateSelectedItemsInPlace";

export const switchInitialSettingReducers = {
  /**
   * flip the setting each selected switch starts at
   */
  flipSelectedSwitchesInitialSetting(
    state,
    { payload: { timestamp } }: PayloadAction<{ timestamp: number }>,
  ) {
    mutateSelectedItemsInPlace(state, { verb: "Flip", timestamp }, (item) => {
      if (item.type === "switch") {
        item.config.initiallyOn = !item.config.initiallyOn;
      }
    });
  },
} satisfies SliceCaseReducers<LevelEditorState>;
