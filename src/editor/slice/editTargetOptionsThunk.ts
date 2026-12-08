import type { EditorThunk } from "../../store/store";
import type { EditorRoomItemId } from "../editorTypes";
import type { TargetOptions } from "../targetsTool/targetOptionsInModifies";
import { targetOptionsOfTarget } from "../targetsTool/TargetsToolTargeting";
import {
  selectTargetsToolTargeting,
  setTargetOptionsOfTargeters,
} from "./levelEditorSlice";

/**
 * change the options the targets tool's targeters target an item with, from
 * the options as they are when it runs - eg after a dialog was open
 */
export const editTargetOptionsThunk =
  (
    jsonItemId: EditorRoomItemId,
    edit: (options: TargetOptions) => TargetOptions,
  ): EditorThunk =>
  (dispatch, getState) => {
    const targetsToolTargeting = selectTargetsToolTargeting(getState());
    const maybeTargetOptions =
      targetsToolTargeting === undefined ? undefined : (
        targetOptionsOfTarget(targetsToolTargeting, jsonItemId)
      );
    // the item may have stopped being a target while a dialog was open:
    if (maybeTargetOptions === undefined) {
      return;
    }
    dispatch(
      setTargetOptionsOfTargeters({
        jsonItemId,
        options: edit(maybeTargetOptions.options),
        timestamp: Date.now(),
      }),
    );
  };
