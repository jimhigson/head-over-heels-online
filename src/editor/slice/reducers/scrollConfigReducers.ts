import type { PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";

import type { ScrollConfig } from "../../../model/json/ItemConfigMap";
import type { LevelEditorState } from "../levelEditorSlice";
import { mutateSelectedItemsInPlace } from "./mutateSelectedItemsInPlace";

export const scrollConfigReducers = {
  /**
   * give every selected scroll this config: markdown of its own, or a page of
   * the manual to show
   */
  setSelectedScrollsConfig(
    state,
    {
      payload: { scrollConfig, timestamp },
    }: PayloadAction<{ scrollConfig: ScrollConfig; timestamp: number }>,
  ) {
    mutateSelectedItemsInPlace(state, { verb: "Edit", timestamp }, (item) => {
      if (item.type === "pickup" && item.config.gives === "scroll") {
        item.config = scrollConfig;
      }
    });
  },
} satisfies SliceCaseReducers<LevelEditorState>;
