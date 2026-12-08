import { store, useEditorAppSelector } from "../../../../store/store";
import {
  resetTool,
  selectTargetsToolTargeting,
} from "../../../slice/levelEditorSlice";
import { maybeLayoutNode } from "../../../slice/PaneLayout";
import { ToolbarButton } from "../../../toolbar/buttons/ToolbarButton";
import { useOpenRoomPane } from "../../useOpenRoomPane";
import { ItemTypeIcons } from "./ItemTypeIcons";

/**
 * a button to stop choosing targets, going back to the pointer tool - shown in
 * the open rooms of the room whose targets are being chosen
 */
export const TargetsToolButtons = () => {
  const { openRoomId } = useOpenRoomPane();
  const maybeTargetsToolTargeting = useEditorAppSelector(
    selectTargetsToolTargeting,
  );
  const paneRoomId = useEditorAppSelector(
    (state) =>
      // the open room could have been closed:
      maybeLayoutNode(state.levelEditor.layout, openRoomId)?.roomId,
  );
  if (import.meta.env.DEV && maybeTargetsToolTargeting === undefined) {
    throw new Error(
      "the targets tool's buttons showed while it wasn't the tool",
    );
  }
  const { targeters, roomId, roomJson } = maybeTargetsToolTargeting!;

  if (paneRoomId !== roomId) {
    return null;
  }

  return (
    <ToolbarButton
      small
      class="w-auto px-1 gap-x-1"
      tooltipContent="Finish choosing targets, going back to the pointer tool"
      onClick={() => store.dispatch(resetTool())}
    >
      <ItemTypeIcons
        jsonItems={targeters.targeters}
        scenery={roomJson.planet}
      />
      <span class="text-single-line">Done editing targets</span>
    </ToolbarButton>
  );
};
