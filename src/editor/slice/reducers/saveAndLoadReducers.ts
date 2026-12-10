import {
  current,
  type PayloadAction,
  type SliceCaseReducers,
} from "@reduxjs/toolkit";
import { produce } from "immer";

import { firstSubRoomId } from "../../../model/firstSubRoomId";
import { migrateCampaignInPlace } from "../../../model/migrations/migrateCampaignInPlace";
import { pick } from "../../../utils/pick";
import type { EditorCampaign } from "../../editorTypes";
import { initialLevelEditorSliceState } from "../initialLevelEditorSliceState";
import { updateForInvalidToolSelectionInPlace } from "../inPlaceMutators/updateForInvalidToolSelectionInPlace";
import type { LevelEditorState } from "../levelEditorSlice";
import { levelEditorSliceCampaignTransientFields } from "../levelEditorSliceTransientFields";
import { openOnlyRoomInPlace } from "../PaneLayout";
import { startingRoomId } from "../startingRoomId";

export const saveAndLoadReducers = {
  loadCampaign(
    _state,
    { payload: { campaign } }: PayloadAction<{ campaign: EditorCampaign }>,
  ) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;

    // older formats are migrated in memory only, until the campaign is saved:
    const migratedCampaign = produce(campaign, migrateCampaignInPlace);

    state.remoteCampaign = migratedCampaign;
    state.campaignInProgress = migratedCampaign;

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
    const roomId = startingRoomId(migratedCampaign);
    openOnlyRoomInPlace(
      state,
      roomId,
      firstSubRoomId(migratedCampaign.rooms[roomId]),
    );
    state.selectedRoomIds = [roomId];
    updateForInvalidToolSelectionInPlace(state);
  },

  /**
   * the user agreed to migrate the campaign the editor kept locally, which is
   * in an older format
   */
  localCampaignMigrated(_state) {
    // cast avoids the immer WritableDraft<> ts-perf issue - see loadCampaign above
    const state = _state as LevelEditorState;

    migrateCampaignInPlace(state.campaignInProgress);
    if (state.remoteCampaign !== undefined) {
      migrateCampaignInPlace(state.remoteCampaign);
    }
    // undo can't step back across the migration, to the older format:
    state.history = initialLevelEditorSliceState.history;
  },

  setRemoteCampaign(
    _state,
    { payload: { campaign } }: PayloadAction<{ campaign: EditorCampaign }>,
  ) {
    // DO REMOVE CAST - for some reason, a severe typescript performance issue was narrowed
    // down specifically to the WritableDraft<> type here - immer was making ts slow when we assigned to
    // the wrapped type. Since the normal type isn't readonly, this wrapping isn't needed anyway
    const state = _state as LevelEditorState;

    state.remoteCampaign = produce(campaign, migrateCampaignInPlace);
  },

  /**
   * After a successful save, the db has assigned a new version number. It becomes
   * the authoritative version for both the synced remote baseline and the working
   * copy, so that the persisted version reflects our own saves (and the next save's
   * force-with-lease check, and the rehydrate check, compare against the truth).
   */
  saveSuccessful(
    _state,
    { payload: { version } }: PayloadAction<{ version: number }>,
  ) {
    // cast avoids the immer WritableDraft<> ts-perf issue - see loadCampaign above
    const state = _state as LevelEditorState;

    // the db assigned this version; it is now authoritative for the working copy
    state.campaignInProgress.locator.version = version;
    // the synced baseline now matches the saved working copy exactly; current()
    // detaches a snapshot so later edits to campaignInProgress don't mutate it
    state.remoteCampaign = current(state.campaignInProgress);
  },
} satisfies SliceCaseReducers<LevelEditorState>;
