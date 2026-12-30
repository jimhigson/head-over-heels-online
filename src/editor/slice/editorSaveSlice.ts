import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ValueOf } from "type-fest";

import type { SaveFailure } from "../../db/campaign";
import type { DbCampaignLocator } from "../../model/modelTypes";
import { clearAllData } from "../../store/slices/clearAllData";
import type {
  EditorSavedCampaignLocator,
  OldFormatEditorCampaign,
} from "../editorTypes";

export const showOkAfterSaveDuration = 2_000;

/**
 * a save under a name and published setting that the user chose
 */
export type SaveAsRequest = {
  campaignName: string;
  publish: boolean;
  /**
   * the user has confirmed stacking a new version on an existing campaign
   */
  overwriteConfirmed?: boolean;
};

/**
 * a save that failed
 */
export type FailedSave = {
  failure: SaveFailure;
  /**
   * what was asked for, so it can be tried again. Undefined for a plain save
   */
  saveAsRequest?: SaveAsRequest;
};

/** a save-as targeting a name the user has already saved, awaiting their say-so */
export type PendingOverwrite = {
  campaignName: string;
  /** the latest version already in the db for this name */
  latest: number;
  publish: boolean;
};

export type LoadFailureType = "noVersionInFormat" | "other" | "tooNew";

/** why the editor could not open a campaign */
export type LoadFailure = {
  type: LoadFailureType;
  campaignLocator: EditorSavedCampaignLocator;
  message: string;
};

/** a failed save or load, shown to the user in the same dialog */
export type IoError =
  | { failure: LoadFailure; type: "loadFailed" }
  | ({ type: "saveFailed" } & FailedSave);

export type EditorSaveDialog =
  | {
      /**
       * as it was loaded from the db, not yet migrated
       */
      campaign: OldFormatEditorCampaign;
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
  /**
   * the version the user last chose to open from a campaign's old versions.
   * They know there are newer ones, so aren't warned about them
   */
  chosenVersion: DbCampaignLocator | undefined;
  /**
   * true from when a save is asked for until its outcome is known
   */
  isSaving: boolean;
};

export const initialEditorSaveState: EditorSaveState = {
  dialog: null,
  justSaved: 0,
  chosenVersion: undefined,
  isSaving: false,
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
    saveFailed(state, { payload: failedSave }: PayloadAction<FailedSave>) {
      state.dialog = { type: "saveFailed", ...failedSave };
    },
    migrationConfirmationShown(
      state,
      { payload: campaign }: PayloadAction<OldFormatEditorCampaign>,
    ) {
      state.dialog = { type: "confirmMigration", campaign };
    },
    loadFailed(state, { payload: failure }: PayloadAction<LoadFailure>) {
      state.dialog = { type: "loadFailed", failure };
    },
    oldVersionChosen(
      state,
      { payload: chosenVersion }: PayloadAction<DbCampaignLocator>,
    ) {
      state.chosenVersion = chosenVersion;
    },
    saveDialogClosed(state) {
      state.dialog = null;
    },
    saveStarted(state) {
      state.isSaving = true;
    },
    saveFinished(state) {
      state.isSaving = false;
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
    selectIsSaving: (state) => state.isSaving,
    selectJustSaved: (state) => state.justSaved > 0,
    /**
     * whether the user chose this version from the campaign's old versions
     */
    selectIsChosenVersion: (
      { chosenVersion },
      { userId, campaignName, version }: DbCampaignLocator,
    ) =>
      chosenVersion !== undefined &&
      chosenVersion.userId === userId &&
      chosenVersion.campaignName === campaignName &&
      chosenVersion.version === version,
  },
});

export type EditorSaveSliceAction = ReturnType<
  ValueOf<typeof editorSaveSlice.actions>
>;

export const {
  loadFailed,
  migrationConfirmationShown,
  oldVersionChosen,
  openCampaignDialogShown,
  overwriteConfirmationShown,
  saveAsDialogShown,
  saveDialogClosed,
  saveFailed,
  saveFinished,
  saveFlashExpired,
  saveFlashShown,
  saveStarted,
} = editorSaveSlice.actions;

export const {
  selectEditorSaveDialog,
  selectIsChosenVersion,
  selectIsSaving,
  selectJustSaved,
} = editorSaveSlice.selectors;
