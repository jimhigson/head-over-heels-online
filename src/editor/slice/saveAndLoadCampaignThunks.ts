import { produce } from "immer";

import { importColumnarEncode } from "../../columnar/encoder.import";
import { noVersionInFormatMessage } from "../../db/campaign";
import { importSupabaseDb } from "../../db/supabaseDb.import";
import { isOlderCampaignFormat } from "../../model/migrations/isOlderCampaignFormat";
import { migrateCampaignInPlace } from "../../model/migrations/migrateCampaignInPlace";
import {
  campaignFormatVersion,
  latestCampaignVersion,
} from "../../model/modelTypes";
import { loadCampaignFromApi } from "../../store/slices/campaigns/campaignApiHelpers";
import {
  loadCampaignsLatestVersionNumber,
  postCampaignsByLocator,
} from "../../store/slices/campaigns/campaignsApiSlice";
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
  saveDialogClosed,
  saveFailed,
  saveFlashExpired,
  saveFlashShown,
  selectEditorSaveDialog,
  showOkAfterSaveDuration,
} from "./editorSaveSlice";
import {
  campaignLoaded,
  commitPendingNudge,
  saveSuccessful,
  selectCurrentCampaignInProgress,
  setCampaignLocator,
  setCampaignPublished,
} from "./levelEditorSlice";

/**
 * the campaign as it was saved, or why it couldn't be
 */
export type SaveResult = Awaited<ReturnType<typeof postCampaignsByLocator>>;

const saveFailedResult: SaveResult = {
  status: "rejected",
  reason: { type: "other", message: "save failed" },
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
 * Save the current campaign to the db with force-with-lease semantics, bumping the
 * in-memory version on success. Returns a SaveResult so the caller can surface a
 * conflict / auth / network failure; pass `force` to override a stale-version
 * conflict (overwriting newer work).
 */
export const saveCampaign =
  ({ force = false }: { force?: boolean } = {}): EditorThunk<
    Promise<SaveResult>
  > =>
  async (dispatch, getState) => {
    checkFormatToSave(selectCurrentCampaignInProgress(getState()));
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

    const { data, error } = await (
      await importSupabaseDb()
    ).supabaseDb.auth.getUser();
    if (error || data.user === null) {
      return {
        status: "rejected",
        reason: { type: "auth", message: "You are not signed in" },
      };
    }

    const userId = data.user.id;
    const { locator } = campaign;
    // saving someone else's campaign, or a bundled one, forks it under your own
    // user: a new campaign with no prior version, so there's nothing to lease against
    const isFork = locator.type === "bundled" || userId !== locator.userId;
    if (isFork) {
      dispatch(
        setCampaignLocator({
          type: "db",
          userId,
          campaignName: locator.campaignName,
          version:
            locator.type === "bundled" ?
              latestCampaignVersion
            : locator.version,
        }),
      );
    }
    const baseVersion = isFork || locator.version <= 0 ? null : locator.version;

    let compressedCampaignRoomsData: string;
    try {
      const columnarEncode = await importColumnarEncode();
      compressedCampaignRoomsData = await compressObject(
        columnarEncode(campaign.rooms),
      );
    } catch (e) {
      console.error("could not compress the campaign", e);
      return saveFailedResult;
    }

    const saveResult = await postCampaignsByLocator(
      { dispatch },
      {
        type: "db",
        userId,
        campaignName: locator.campaignName,
        // saves as the version after the latest - the db stored proc gives back
        // the actual version it saved under:
        version: latestCampaignVersion,
      },
      {
        data: compressedCampaignRoomsData,
        published: campaign.meta?.published ?? false,
        baseVersion,
        force,
      },
    );
    if (saveResult.status === "fulfilled") {
      dispatch(
        saveSuccessful({
          campaignLocator: {
            type: "db",
            userId,
            campaignName: campaign.locator.campaignName,
            version: saveResult.value.campaignDbRowDao.version,
          },
        }),
      );
    }
    return saveResult;
  };

export type SaveAsResult =
  | { latest: number; needsConfirmation: true }
  | { needsConfirmation: false; saveResult: SaveResult };

/**
 * Save the current campaign under a (possibly different) name, always under the
 * current user's account. Fetches the db's latest version for the target name
 * first: a never-saved name saves as v1; an existing name needs the user to
 * confirm stacking a new version on top of it (`needsConfirmation` result -
 * re-dispatch with `overwriteConfirmed` once they have). No slice state is
 * mutated until the save is actually going ahead.
 */
export const saveCampaignAs =
  ({
    campaignName,
    publish,
    overwriteConfirmed = false,
  }: {
    campaignName: string;
    publish: boolean;
    /** the user has confirmed stacking a new version on an existing campaign */
    overwriteConfirmed?: boolean;
  }): EditorThunk<Promise<SaveAsResult>> =>
  async (dispatch, getState) => {
    checkFormatToSave(selectCurrentCampaignInProgress(getState()));
    const { data, error } = await (
      await importSupabaseDb()
    ).supabaseDb.auth.getUser();
    if (error || data.user === null) {
      return {
        needsConfirmation: false,
        saveResult: {
          status: "rejected",
          reason: { type: "auth", message: "You are not signed in" },
        },
      };
    }
    const userId = data.user.id;

    const { locator } = selectCurrentCampaignInProgress(getState());
    if (
      locator.type !== "unsaved" &&
      userId === locator.userId &&
      campaignName === locator.campaignName
    ) {
      // saving over ourselves is just a plain save - keep the existing version
      // lease so a genuine remote conflict still surfaces
      dispatch(setCampaignPublished(publish));
      return {
        needsConfirmation: false,
        saveResult: await dispatch(saveCampaign({ force: false })),
      };
    }

    const latestResult = await loadCampaignsLatestVersionNumber(
      { dispatch },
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
    if (latest > 0 && !overwriteConfirmed) {
      return { needsConfirmation: true, latest };
    }

    dispatch(setCampaignPublished(publish));
    // version 0 for a never-saved name (no lease - the db assigns v1); otherwise the
    // fetched latest becomes the force-with-lease base, so a save racing in
    // between the check and the save is still caught as a conflict
    dispatch(
      setCampaignLocator({ type: "db", userId, campaignName, version: latest }),
    );

    return {
      needsConfirmation: false,
      saveResult: await dispatch(saveCampaign({ force: false })),
    };
  };

/**
 * surface a save's outcome in the editorSave slice: a passing save closes any
 * open dialog and shows the "vN" flash on the save button; a failing one shows
 * the IoErrorDialog
 */
export const saveOutcomeShown =
  (saveResult: SaveResult): EditorThunk =>
  (dispatch) => {
    if (saveResult.status === "fulfilled") {
      dispatch(saveDialogClosed());
      dispatch(saveFlashShown());
      setTimeout(() => dispatch(saveFlashExpired()), showOkAfterSaveDuration);
    } else {
      dispatch(saveFailed(saveResult.reason));
    }
  };

/**
 * the toolbar save button: an unnamed campaign starts the save-as journey;
 * otherwise saves, showing the outcome. `force` overrides a stale-version
 * conflict (from the IoErrorDialog's force-save/retry buttons)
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
  ({
    campaignName,
    publish,
    overwriteConfirmed = false,
  }: {
    campaignName: string;
    publish: boolean;
    overwriteConfirmed?: boolean;
  }): EditorThunk<Promise<void>> =>
  async (dispatch) => {
    dispatch(saveDialogClosed());
    const result = await dispatch(
      saveCampaignAs({ campaignName, publish, overwriteConfirmed }),
    );
    if (result.needsConfirmation) {
      dispatch(
        overwriteConfirmationShown({
          campaignName,
          publish,
          latest: result.latest,
        }),
      );
    } else {
      dispatch(saveOutcomeShown(result.saveResult));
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
 * the IoErrorDialog's "load latest" button: discard local changes and load
 * the newest version from the db
 */
export const latestVersionLoadedInsteadOfSaving =
  (): EditorThunk<Promise<void>> => async (dispatch, getState) => {
    const campaign = selectCurrentCampaignInProgress(getState());
    dispatch(saveDialogClosed());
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
