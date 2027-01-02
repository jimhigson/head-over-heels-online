import {
  current,
  type PayloadAction,
  type SliceCaseReducers,
} from "@reduxjs/toolkit";

import { firstSubRoomId } from "../../../model/firstSubRoomId";
import type { CampaignToMigrate } from "../../../model/migrations/CampaignToMigrate";
import { migrateCampaignInPlace } from "../../../model/migrations/migrateCampaignInPlace";
import {
  campaignFormatVersion,
  type DbCampaignLocator,
} from "../../../model/modelTypes";
import { pick } from "../../../utils/pick";
import type { EditorCampaign } from "../../editorTypes";
import { initialLevelEditorSliceState } from "../initialLevelEditorSliceState";
import { updateForInvalidToolSelectionInPlace } from "../inPlaceMutators/updateForInvalidToolSelectionInPlace";
import type { LevelEditorState } from "../levelEditorSlice";
import { levelEditorSliceCampaignTransientFields } from "../levelEditorSliceTransientFields";
import { openOnlyRoomInPlace } from "../PaneLayout";
import { startingRoomId } from "../startingRoomId";

export type CampaignLoadedPayload = {
  /**
   * the campaign to edit, which has to be in the current format
   */
  campaign: EditorCampaign;
  /**
   * the campaign as it is in the db. This is usually the same as
   * @see `campaign`, except if we loaded an old format campaign,
   * in which case this remains the older version in the db,
   * and campaign is the migrated version
   */
  remoteCampaign: CampaignToMigrate;
};

export const saveAndLoadReducers = {
  /**
   * opens a campaign for editing
   */
  campaignLoaded(
    _state,
    {
      payload: { campaign, remoteCampaign },
    }: PayloadAction<CampaignLoadedPayload>,
  ) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;

    if (
      import.meta.env.DEV &&
      campaign.formatVersion !== campaignFormatVersion
    ) {
      throw new Error(
        `campaign has to be migrated from format ${campaign.formatVersion} to ${campaignFormatVersion} before it is loaded`,
      );
    }

    state.remoteCampaign = remoteCampaign;
    state.campaignInProgress = campaign;

    // clear transient editor state - this shouldn't be kept between campaigns:
    Object.assign(
      state,
      pick(
        initialLevelEditorSliceState,
        ...levelEditorSliceCampaignTransientFields,
        "history",
      ),
    );

    // start the editor in the campaign's starting room:
    const roomId = startingRoomId(campaign);
    openOnlyRoomInPlace(state, roomId, firstSubRoomId(campaign.rooms[roomId]));
    state.selectedRoomIds = [roomId];
    updateForInvalidToolSelectionInPlace(state);
  },

  /**
   * the user agreed to migrate the campaign the editor kept locally, which is
   * in an older format. What is in the db isn't migrated until this is saved, so
   * the remote campaign is left as it is
   */
  localCampaignMigrated(_state) {
    // cast avoids the immer WritableDraft<> ts-perf issue - see campaignLoaded above
    const state = _state as LevelEditorState;

    migrateCampaignInPlace(state.campaignInProgress);
    // undo can't step back across the migration, to the older format:
    state.history = initialLevelEditorSliceState.history;
  },

  /**
   * After a successful save, the open campaign becomes the one that was saved:
   * under the user and name it was saved as, at the version the db gave it. The
   * next save, and the check for newer versions, compare against that version.
   * Edits made during the save weren't in it, so they are still unsaved.
   */
  saveSuccessful(
    _state,
    {
      payload: { campaignLocator, published, savedRooms },
    }: PayloadAction<{
      campaignLocator: DbCampaignLocator;
      published: boolean;
      /**
       * the rooms as they were sent to the db
       */
      savedRooms: EditorCampaign["rooms"];
    }>,
  ) {
    // cast avoids the immer WritableDraft<> ts-perf issue - see campaignLoaded above
    const state = _state as LevelEditorState;

    // the db assigned this version; it is now authoritative for the working copy
    state.campaignInProgress.locator = campaignLocator;
    state.campaignInProgress.meta = { published };
    // current() detaches a snapshot, so later edits to campaignInProgress don't mutate it
    state.remoteCampaign = {
      ...current(state.campaignInProgress),
      rooms: savedRooms,
    };
  },
} satisfies SliceCaseReducers<LevelEditorState>;
