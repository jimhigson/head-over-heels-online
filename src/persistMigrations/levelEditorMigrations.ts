import { createMigrate } from "redux-persist";

import type { Tool } from "../editor/RoomEditingArea/interactivity/Tool";
import type { LevelEditorState } from "../editor/slice/levelEditorSlice";
import type { UnsavedCampaignLocator } from "../model/modelTypes";
import {
  addTypeToCampaignLocatorInPlace,
  type StoredCampaignLocator,
} from "./addTypeToCampaignLocatorInPlace";

/**
 * what the migrations read and write of a campaign kept by the editor
 */
type StoredEditorCampaign = {
  locator: StoredCampaignLocator | UnsavedCampaignLocator;
  formatVersion?: null;
};

/**
 * the levelEditor slice's schema migrations, by the persist version that
 * introduced each. These never touch a campaign's rooms, since the editor asks
 * before migrating those from an older campaign format
 */
export const levelEditorMigrations = createMigrate({
  // v28: campaigns record their format, and their locators gained a type. The
  // undo history is emptied, since v27 kept whole rooms in it, not patches -
  // and undo can't step back across migrating the campaign's format anyway. The
  // tool goes back to the pointer, since v27 kept the item tool's item another way.
  //
  // Needed for campaigns kept by v27 (released August 2026) and earlier.
  28(state) {
    if (!state) {
      return state;
    }
    const editorState = state as unknown as {
      campaignInProgress: StoredEditorCampaign;
      remoteCampaign?: StoredEditorCampaign;
      history: LevelEditorState["history"];
      tool: Tool;
    };
    editorState.history = {};
    editorState.tool = { type: "pointer" };
    const { campaignInProgress, remoteCampaign } = editorState;
    for (const campaign of [campaignInProgress, remoteCampaign]) {
      if (campaign === undefined) {
        continue;
      }
      const { locator } = campaign;
      if (
        locator.type === "unsaved" ||
        // a campaign that was never saved was kept as one without a name:
        locator.campaignName === undefined
      ) {
        campaign.locator = { type: "unsaved" };
      } else {
        addTypeToCampaignLocatorInPlace(locator);
      }
      campaign.formatVersion = null;
    }
    return state;
  },
});
