import type {
  PayloadAction,
  SliceCaseReducers,
  SliceSelectors,
} from "@reduxjs/toolkit";

import type { LevelEditorState } from "../levelEditorSlice";

/**
 * how many recently chosen cmd-k entries are kept
 */
const cmdKRecentEntryCount = 3;

export const cmdKRecentReducers = {
  /**
   * adds a cmd-k entry to the recent list
   */
  cmdKEntryChosen(state, { payload: entryKey }: PayloadAction<string>) {
    state.cmdKRecentEntryKeys = [
      entryKey,
      ...state.cmdKRecentEntryKeys.filter((key) => key !== entryKey),
    ].slice(0, cmdKRecentEntryCount);
  },
} satisfies SliceCaseReducers<LevelEditorState>;

export const cmdKRecentSelectors = {
  selectCmdKRecentEntryKeys: (state: LevelEditorState) =>
    state.cmdKRecentEntryKeys,
} satisfies SliceSelectors<LevelEditorState>;
