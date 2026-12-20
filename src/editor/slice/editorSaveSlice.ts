import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ValueOf } from "type-fest";

import type { SaveFailure } from "../../db/campaign";
import type { CampaignLocator } from "../../model/modelTypes";
import { clearAllData } from "../../store/slices/clearAllData";
import type { EditorCampaign } from "../editorTypes";

export const showOkAfterSaveDuration = 2_000;

/** a save-as targeting a name the user has already saved, awaiting their say-so */
export type PendingOverwrite = {
  campaignName: string;
  /** the latest version already in the db for this name */
  latest: number;
  publish: boolean;
};

export type LoadFailureType = "other" | "tooNew";

/** why the editor could not open a campaign */
export type LoadFailure = {
  type: LoadFailureType;
  campaignLocator: CampaignLocator;
  message: string;
};

/** a failed save or load, shown to the user in the same dialog */
export type IoError =
  | { failure: LoadFailure; type: "loadFailed" }
  | { failure: SaveFailure; type: "saveFailed" };

export type EditorSaveDialog =
  | {
      /**
       * loaded from the db in an older format, so not yet migrated
       */
      campaign: EditorCampaign;
      type: "confirmMigration";
    }
  | ({ type: "confirmOverwrite" } & PendingOverwrite)
  | { type: "openCampaign" }
  | { type: "saveAs" }
  | IoError;

export type EditorSaveState = {
  /** the dialog currently shown for the save/open journeys, if any */
  dialog: EditorSaveDialog | null;
  /** >0 while the post-save "vN" flash is showing on the save button */
  justSaved: number;
};

export const initialEditorSaveState: EditorSaveState = {
  dialog: null,
  justSaved: 0,
};

export const editorSaveSlice = createSlice({
  name: "editorSave",
  initialState: initialEditorSaveState,
  reducers: {
    saveAsDialogShown(state) {
      state.dialog = { type: "saveAs" };
    },
    openCampaignDialogShown(state) {
      state.dialog = { type: "openCampaign" };
    },
    overwriteConfirmationShown(
      state,
      { payload }: PayloadAction<PendingOverwrite>,
    ) {
      state.dialog = { type: "confirmOverwrite", ...payload };
    },
    saveFailed(state, { payload: failure }: PayloadAction<SaveFailure>) {
      state.dialog = { type: "saveFailed", failure };
    },
    migrationConfirmationShown(
      state,
      { payload: campaign }: PayloadAction<EditorCampaign>,
    ) {
      state.dialog = { type: "confirmMigration", campaign };
    },
    loadFailed(state, { payload: failure }: PayloadAction<LoadFailure>) {
      state.dialog = { type: "loadFailed", failure };
    },
    saveDialogClosed(state) {
      state.dialog = null;
    },
    saveFlashShown(state) {
      state.justSaved++;
    },
    saveFlashExpired(state) {
      state.justSaved = Math.max(0, state.justSaved - 1);
    },
  },
  extraReducers(builder) {
    builder.addCase(clearAllData, () => initialEditorSaveState);
  },
  selectors: {
    selectEditorSaveDialog: (state) => state.dialog,
    selectJustSaved: (state) => state.justSaved > 0,
  },
});

export type EditorSaveSliceAction = ReturnType<
  ValueOf<typeof editorSaveSlice.actions>
>;

export const {
  loadFailed,
  migrationConfirmationShown,
  openCampaignDialogShown,
  overwriteConfirmationShown,
  saveAsDialogShown,
  saveDialogClosed,
  saveFailed,
  saveFlashExpired,
  saveFlashShown,
} = editorSaveSlice.actions;

export const { selectEditorSaveDialog, selectJustSaved } =
  editorSaveSlice.selectors;
