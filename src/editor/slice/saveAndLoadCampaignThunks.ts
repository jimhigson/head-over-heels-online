import { produce } from "immer";

import { importColumnarEncode } from "../../columnar/encoder.import";
import { noVersionInFormatMessage } from "../../db/campaign";
import { isOlderCampaignFormat } from "../../model/migrations/isOlderCampaignFormat";
import { migrateCampaignInPlace } from "../../model/migrations/migrateCampaignInPlace";
import {
  campaignFormatVersion,
  latestCampaignVersion,
} from "../../model/modelTypes";
import { selectLoggedInUser } from "../../store/slices/auth/authApiSlice";
import { loadCampaignFromApi } from "../../store/slices/campaigns/campaignApiHelpers";
import {
  loadCampaignsLatestVersionNumber,
  postCampaignsByLocator,
} from "../../store/slices/campaigns/campaignsApi";
import type { EditorThunk } from "../../store/store";
import { compressObject } from "../../utils/compressObject";
import {
  campaignIsSaved,
  type EditorCampaign,
  type EditorSavedCampaignLocator,
  type OldFormatEditorCampaign,
  type SavedEditorCampaign,
} from "../editorTypes";
import {
  loadFailed,
  migrationConfirmationShown,
  oldVersionChosen,
  overwriteConfirmationShown,
  saveAsDialogShown,
  type SaveAsRequest,
  saveDialogClosed,
  saveFailed,
  saveFinished,
  saveFlashExpired,
  saveFlashShown,
  saveStarted,
  selectEditorSaveDialog,
  selectIsSaving,
  showOkAfterSaveDuration,
} from "./editorSaveSlice";
import {
  campaignLoaded,
  commitPendingNudge,
  saveSuccessful,
  selectCurrentCampaignInProgress,
} from "./levelEditorSlice";

/**
 * the campaign as it was saved, or why it couldn't be
 */
export type SaveResult = Awaited<ReturnType<typeof postCampaignsByLocator>>;

const saveFailedResult: SaveResult = {
  status: "rejected",
  reason: { type: "other", message: "save failed" },
};

const notSignedInResult: SaveResult = {
  status: "rejected",
  reason: { type: "auth", message: "You are not signed in" },
};

/**
 * throws if the campaign isn't in the current format, as every save is recorded
 * as being in it
 */
const checkFormatToSave = ({ formatVersion }: EditorCampaign): void => {
  if (formatVersion !== campaignFormatVersion) {
    throw new Error(
      `a campaign in format ${formatVersion} can't be saved until it is migrated to format ${campaignFormatVersion}`,
    );
  }
};

/**
 * save the campaign's rooms to the db, under the given user and name. The open
 * campaign only takes that user and name once it has been saved
 */
const saveRoomsAsCampaignThunk =
  ({
    campaign: { rooms, locator: locatorBeforeSaving },
    userId,
    campaignName,
    published,
    baseVersion,
    force,
  }: {
    /**
     * the open campaign, as it was when the user asked to save it
     */
    campaign: EditorCampaign;
    userId: string;
    campaignName: string;
    published: boolean;
    /**
     * the version it was made from: the save is refused if the db has a newer
     * one. Not checked if null
     */
    baseVersion: null | number;
    /**
     * save even if the db has a newer version
     */
    force: boolean;
  }): EditorThunk<Promise<SaveResult>> =>
  async (dispatch, getState) => {
    let compressedCampaignRoomsData: string;
    try {
      const columnarEncode = await importColumnarEncode();
      compressedCampaignRoomsData = await compressObject(columnarEncode(rooms));
    } catch (e) {
      console.error("could not compress the campaign", e);
      return saveFailedResult;
    }

    const saveResult = await postCampaignsByLocator(
      {
        type: "db",
        userId,
        campaignName,
        // saves as the version after the latest - the db stored proc gives back
        // the actual version it saved under:
        version: latestCampaignVersion,
      },
      { data: compressedCampaignRoomsData, published, baseVersion, force },
    );
    if (
      saveResult.status === "fulfilled" &&
      // another campaign could have been opened during the save:
      selectCurrentCampaignInProgress(getState()).locator ===
        locatorBeforeSaving
    ) {
      const { version } = saveResult.value.campaignDbRowDao;
      dispatch(
        saveSuccessful({
          campaignLocator: { type: "db", userId, campaignName, version },
          published,
          savedRooms: rooms,
        }),
      );
    }
    return saveResult;
  };

/**
 * Save the current campaign to the db with force-with-lease semantics, bumping the
 * in-memory version on success. Returns a SaveResult so the caller can surface a
 * conflict / auth / network failure; pass `force` to override a stale-version
 * conflict (overwriting newer work).
 */
const saveOpenCampaignThunk =
  ({ force = false }: { force?: boolean } = {}): EditorThunk<
    Promise<SaveResult>
  > =>
  async (dispatch, getState) => {
    // nudges still being previewed are saved too:
    dispatch(commitPendingNudge());
    const campaign = selectCurrentCampaignInProgress(getState());
    if (!campaignIsSaved(campaign)) {
      return {
        status: "rejected",
        reason: {
          type: "other",
          message: "Campaign is not named, can't save",
        },
      };
    }

    // the db refuses the save if this login has expired:
    const maybeUser = selectLoggedInUser(getState());
    if (maybeUser === undefined) {
      return notSignedInResult;
    }
    const { id: userId } = maybeUser;
    const { locator, meta } = campaign;
    // saving someone else's campaign, or a bundled one, forks it under your own
    // user: a new campaign with no prior version, so there's nothing to lease against
    const isFork = locator.type === "bundled" || userId !== locator.userId;

    return dispatch(
      saveRoomsAsCampaignThunk({
        campaign,
        userId,
        campaignName: locator.campaignName,
        published: meta?.published ?? false,
        baseVersion: isFork || locator.version <= 0 ? null : locator.version,
        force,
      }),
    );
  };

export type SaveAsResult =
  | { latest: number; needsConfirmation: true }
  | { needsConfirmation: false; saveResult: SaveResult };

/**
 * Save the current campaign under a (possibly different) name, always under the
 * current user's account. Fetches the db's latest version for the target name
 * first: a never-saved name saves as v1; an existing name needs the user to
 * confirm stacking a new version on top of it (`needsConfirmation` result -
 * re-dispatch with `overwriteConfirmed` once they have). The open campaign keeps
 * its own name, user and version unless the save succeeds.
 */
const saveOpenCampaignAsThunk =
  (
    { campaignName, publish, overwriteConfirmed = false }: SaveAsRequest,
    {
      force = false,
    }: {
      /**
       * save even if the db has a newer version
       */
      force?: boolean;
    } = {},
  ): EditorThunk<Promise<SaveAsResult>> =>
  async (dispatch, getState) => {
    // nudges still being previewed are saved too:
    dispatch(commitPendingNudge());
    // another campaign could be opened while waiting for the request below:
    const campaign = selectCurrentCampaignInProgress(getState());

    const maybeUser = selectLoggedInUser(getState());
    if (maybeUser === undefined) {
      return { needsConfirmation: false, saveResult: notSignedInResult };
    }
    const { id: userId } = maybeUser;

    const { locator } = campaign;
    if (
      locator.type === "db" &&
      userId === locator.userId &&
      campaignName === locator.campaignName
    ) {
      // saving over ourselves is just a plain save - keep the existing version
      // lease so a genuine remote conflict still surfaces
      return {
        needsConfirmation: false,
        saveResult: await dispatch(
          saveRoomsAsCampaignThunk({
            campaign,
            userId,
            campaignName,
            published: publish,
            baseVersion: locator.version <= 0 ? null : locator.version,
            force,
          }),
        ),
      };
    }

    const latestResult = await loadCampaignsLatestVersionNumber(
      { campaignName, userId },
      { forceNewRequest: true },
    );
    if (latestResult.status === "rejected") {
      return {
        needsConfirmation: false,
        saveResult: {
          status: "rejected",
          reason: {
            type: "network",
            message: "could not check for an existing campaign with this name",
          },
        },
      };
    }

    const { value: latest } = latestResult;
    if (latest > 0 && !overwriteConfirmed && !force) {
      return { needsConfirmation: true, latest };
    }

    return {
      needsConfirmation: false,
      saveResult: await dispatch(
        saveRoomsAsCampaignThunk({
          campaign,
          userId,
          campaignName,
          published: publish,
          // no lease for a never-saved name - the db assigns v1. Otherwise, a save
          // racing in between the check and this save is still caught as a conflict
          baseVersion: latest === 0 ? null : latest,
          force,
        }),
      ),
    };
  };

const alreadySavingResult: SaveResult = {
  status: "rejected",
  reason: { type: "other", message: "The campaign is already being saved" },
};

/**
 * runs a save, unless another is still running. A save is made from the version
 * the one before it wrote, which isn't known until that one finishes
 */
const saveUnlessAlreadySavingThunk =
  <Result>(
    saveThunk: EditorThunk<Promise<Result>>,
    /**
     * the result to give if another save is running
     */
    resultIfAlreadySaving: NoInfer<Result>,
  ): EditorThunk<Promise<Result>> =>
  async (dispatch, getState) => {
    checkFormatToSave(selectCurrentCampaignInProgress(getState()));
    if (selectIsSaving(getState())) {
      return resultIfAlreadySaving;
    }
    dispatch(saveStarted());
    try {
      return await dispatch(saveThunk);
    } finally {
      dispatch(saveFinished());
    }
  };

/**
 * saves the open campaign under its own name, one save at a time
 */
export const saveCampaign = (
  ...saveArgs: Parameters<typeof saveOpenCampaignThunk>
): EditorThunk<Promise<SaveResult>> =>
  saveUnlessAlreadySavingThunk(
    saveOpenCampaignThunk(...saveArgs),
    alreadySavingResult,
  );

/**
 * saves the open campaign under a name the user chose, one save at a time
 */
export const saveCampaignAs = (
  ...saveAsArgs: Parameters<typeof saveOpenCampaignAsThunk>
): EditorThunk<Promise<SaveAsResult>> =>
  saveUnlessAlreadySavingThunk(saveOpenCampaignAsThunk(...saveAsArgs), {
    needsConfirmation: false,
    saveResult: alreadySavingResult,
  });

/**
 * surface a save's outcome in the editorSave slice: a passing save closes any
 * open dialog and shows the "vN" flash on the save button; a failing one shows
 * the IoErrorDialog
 */
export const saveOutcomeShown =
  (
    saveResult: SaveResult,
    /**
     * what was asked for, if this was a save-as
     */
    saveAsRequest?: SaveAsRequest,
  ): EditorThunk =>
  (dispatch) => {
    if (saveResult.status === "fulfilled") {
      dispatch(saveDialogClosed());
      dispatch(saveFlashShown());
      setTimeout(() => dispatch(saveFlashExpired()), showOkAfterSaveDuration);
    } else {
      dispatch(saveFailed({ failure: saveResult.reason, saveAsRequest }));
    }
  };

/**
 * the toolbar save button: an unnamed campaign starts the save-as journey;
 * otherwise saves, showing the outcome. `force` overrides a stale-version
 * conflict
 */
export const savePressed =
  ({ force = false }: { force?: boolean } = {}): EditorThunk<Promise<void>> =>
  async (dispatch, getState) => {
    if (!campaignIsSaved(selectCurrentCampaignInProgress(getState()))) {
      dispatch(saveAsDialogShown());
      return;
    }
    dispatch(saveOutcomeShown(await dispatch(saveCampaign({ force }))));
  };

/**
 * the SaveAsDialog's save button: closes it and runs the save-as journey,
 * which may pause on the ConfirmSaveOverDialog before anything is written
 */
export const saveAsSubmitted =
  (
    saveAsRequest: SaveAsRequest,
    {
      force = false,
    }: {
      /**
       * save even if the db has a newer version
       */
      force?: boolean;
    } = {},
  ): EditorThunk<Promise<void>> =>
  async (dispatch) => {
    dispatch(saveDialogClosed());
    const result = await dispatch(saveCampaignAs(saveAsRequest, { force }));
    if (result.needsConfirmation) {
      dispatch(
        overwriteConfirmationShown({
          campaignName: saveAsRequest.campaignName,
          publish: saveAsRequest.publish,
          latest: result.latest,
        }),
      );
    } else {
      dispatch(saveOutcomeShown(result.saveResult, saveAsRequest));
    }
  };

/** the ConfirmSaveOverDialog's confirm button */
export const confirmOverwritePressed =
  (): EditorThunk<Promise<void>> => async (dispatch, getState) => {
    const dialog = selectEditorSaveDialog(getState());
    if (dialog?.type !== "confirmOverwrite") {
      throw new Error(
        "can only confirm an overwrite while the confirmation is showing",
      );
    }
    const { campaignName, publish } = dialog;
    await dispatch(
      saveAsSubmitted({ campaignName, publish, overwriteConfirmed: true }),
    );
  };

/**
 * the IoErrorDialog's retry and force-save buttons: ask again for the save that
 * failed, under the same name
 */
export const failedSaveRetriedThunk =
  ({ force = false }: { force?: boolean } = {}): EditorThunk<Promise<void>> =>
  async (dispatch, getState) => {
    const dialog = selectEditorSaveDialog(getState());
    if (dialog?.type !== "saveFailed") {
      throw new Error("can only retry a save while its failure is showing");
    }
    const { saveAsRequest } = dialog;
    // closed while saving, so its buttons can't be pressed again:
    dispatch(saveDialogClosed());
    await dispatch(
      saveAsRequest === undefined ?
        savePressed({ force })
      : saveAsSubmitted(saveAsRequest, { force }),
    );
  };

/**
 * the IoErrorDialog's "load latest" button: discard local changes and load
 * the newest version from the db
 */
export const latestVersionLoadedInsteadOfSaving =
  (): EditorThunk<Promise<void>> => async (dispatch, getState) => {
    const campaign = selectCurrentCampaignInProgress(getState());
    const dialog = selectEditorSaveDialog(getState());
    dispatch(saveDialogClosed());

    if (dialog?.type === "saveFailed" && dialog.saveAsRequest !== undefined) {
      const { saveAsRequest } = dialog;
      // a save-as is always to the user's own campaigns:
      const maybeUser = selectLoggedInUser(getState());
      if (maybeUser === undefined) {
        dispatch(saveOutcomeShown(notSignedInResult, saveAsRequest));
        return;
      }
      await dispatch(
        loadCampaignIntoEditor({
          type: "db",
          userId: maybeUser.id,
          campaignName: saveAsRequest.campaignName,
          version: latestCampaignVersion,
        }),
      );
      return;
    }

    if (campaign.locator.type === "db") {
      await dispatch(
        loadCampaignIntoEditor({
          ...campaign.locator,
          version: latestCampaignVersion,
        }),
      );
    }
  };

/** the "revert" menu item: reload the campaign as last saved */
export const revertPressed =
  (): EditorThunk<Promise<void>> => async (dispatch, getState) => {
    const campaign = selectCurrentCampaignInProgress(getState());
    if (!campaignIsSaved(campaign)) {
      throw new Error("can only revert a campaign that has been saved");
    }
    await dispatch(
      loadCampaignIntoEditor(campaign.locator, {
        // it is already open, so if it is in an older format, they have agreed:
        migrateWithoutAsking: true,
      }),
    );
  };

/** the OpenCampaignDialog's selection: close it and load the chosen campaign */
export const openCampaignSubmitted =
  (campaignLocator: EditorSavedCampaignLocator): EditorThunk<Promise<void>> =>
  async (dispatch) => {
    dispatch(saveDialogClosed());
    if (
      campaignLocator.type === "db" &&
      campaignLocator.version !== latestCampaignVersion
    ) {
      dispatch(oldVersionChosen(campaignLocator));
    }
    await dispatch(loadCampaignIntoEditor(campaignLocator));
  };

/**
 * migrate a campaign loaded in an older format, and open it. What is in the db
 * stays in that format until the campaign is saved
 */
const oldFormatCampaignLoaded = (remoteCampaign: OldFormatEditorCampaign) =>
  campaignLoaded({
    // migrating it is what makes it an EditorCampaign:
    campaign: produce(remoteCampaign, migrateCampaignInPlace) as EditorCampaign,
    remoteCampaign,
  });

/**
 * the MigrateCampaignDialog's agreement: migrate and open the campaign it asked
 * about
 */
export const campaignMigrationConfirmedThunk =
  (): EditorThunk => (dispatch, getState) => {
    const dialog = selectEditorSaveDialog(getState());
    if (dialog?.type !== "confirmMigration") {
      throw new Error(
        "can only confirm a migration while the confirmation is showing",
      );
    }
    dispatch(saveDialogClosed());
    dispatch(oldFormatCampaignLoaded(dialog.campaign));
  };

/** fetch a campaign fresh from the api and load it into the editor */
export const loadCampaignIntoEditor =
  (
    campaignLocator: EditorSavedCampaignLocator,
    {
      migrateWithoutAsking = false,
    }: {
      /**
       * for a campaign the user has already agreed to migrate
       */
      migrateWithoutAsking?: boolean;
    } = {},
  ): EditorThunk<Promise<void>> =>
  async (dispatch) => {
    const result = await loadCampaignFromApi(campaignLocator, {
      forceNewRequest: true,
    });

    if (result.status === "fulfilled") {
      const campaign = result.value as SavedEditorCampaign;
      console.info("loaded", campaign);
      // newer formats can't be migrated:
      if (
        campaign.formatVersion !== null &&
        campaign.formatVersion > campaignFormatVersion
      ) {
        dispatch(
          loadFailed({
            type: "tooNew",
            campaignLocator,
            message: `campaign is in format ${campaign.formatVersion}, but this editor reads up to format ${campaignFormatVersion}`,
          }),
        );
        return;
      }
      // older ones are only migrated once the user agrees:
      if (isOlderCampaignFormat(campaign.formatVersion)) {
        dispatch(
          migrateWithoutAsking ?
            oldFormatCampaignLoaded(campaign)
          : migrationConfirmationShown(campaign),
        );
        return;
      }
      dispatch(campaignLoaded({ campaign, remoteCampaign: campaign }));
    } else {
      console.error("Failed to load:", result.reason);
      dispatch(
        loadFailed({
          type:
            (
              result.reason.some(
                ({ message }) => message === noVersionInFormatMessage,
              )
            ) ?
              "noVersionInFormat"
            : "other",
          campaignLocator,
          message: result.reason.map(({ message }) => message).join("\n"),
        }),
      );
    }
  };
