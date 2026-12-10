import type { EditorThunk } from "../../store/store";
import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";
import type { TargetingControllers } from "../targetsTool/TargetingControllers";
import type { TargetOptions } from "../targetsTool/targetOptionsInControls";
import { targetOptionsOfTarget } from "../targetsTool/targetOptionsOfTarget";
import {
  changeHowTargetedItemsAreModified,
  selectCurrentCampaignInProgress,
} from "./levelEditorSlice";

/**
 * change the options controllers target an item with, from the options as
 * they are when it runs - eg after a dialog was open
 */
export const editTargetOptionsThunk =
  (
    controllers: TargetingControllers,
    jsonItemId: EditorRoomItemId,
    edit: (options: TargetOptions) => TargetOptions,
  ): EditorThunk =>
  (dispatch, getState) => {
    const maybeTargetOptions = targetOptionsOfTarget(
      selectCurrentCampaignInProgress(getState()).rooms[
        controllers.roomId
      ] as EditorRoomJson,
      controllers.controllerItemIds,
      jsonItemId,
    );
    // the item may have stopped being a target while a dialog was open:
    if (maybeTargetOptions === undefined) {
      return;
    }
    dispatch(
      changeHowTargetedItemsAreModified({
        controllers,
        jsonItemId,
        options: edit(maybeTargetOptions.options),
        timestamp: Date.now(),
      }),
    );
  };
