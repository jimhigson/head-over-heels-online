import { store, useEditorAppSelector } from "../../../../store/store";
import type { EditorRoomJson } from "../../../editorTypes";
import {
  resetTool,
  selectCurrentCampaignInProgress,
  selectTool,
} from "../../../slice/levelEditorSlice";
import { maybeLayoutNode } from "../../../slice/PaneLayout";
import { ToolbarButton } from "../../../toolbar/buttons/ToolbarButton";
import { useOpenRoomPane } from "../../useOpenRoomPane";
import type { TargetsTool } from "../Tool";
import { ItemTypeIcons } from "./ItemTypeIcons";

/**
 * a button to stop choosing targets, going back to the pointer tool - shown in
 * the open rooms of the room whose targets are being chosen
 */
export const TargetsToolButtons = () => {
  const { openRoomId } = useOpenRoomPane();
  const tool = useEditorAppSelector(selectTool);
  const campaign = useEditorAppSelector(selectCurrentCampaignInProgress);
  const paneRoomId = useEditorAppSelector(
    (state) =>
      // the open room could have been closed:
      maybeLayoutNode(state.levelEditor.layout, openRoomId)?.roomId,
  );
  if (import.meta.env.DEV && tool.type !== "targets") {
    throw new Error(
      "the targets tool's buttons showed while it wasn't the tool",
    );
  }
  const { roomId, controllerItemIds: controllerIds } = tool as TargetsTool;

  if (paneRoomId !== roomId) {
    return null;
  }
  const roomJson = campaign.rooms[roomId] as EditorRoomJson;

  return (
    <ToolbarButton
      small
      class="w-auto px-1 gap-x-1"
      tooltipContent="Finish choosing targets, going back to the pointer tool"
      onClick={() => store.dispatch(resetTool())}
    >
      <ItemTypeIcons
        jsonItems={controllerIds.map(
          (controllerId) => roomJson.items[controllerId],
        )}
        scenery={roomJson.planet}
      />
      <span class="text-single-line">Done editing targets</span>
    </ToolbarButton>
  );
};
