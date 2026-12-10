import { useEditorAppSelector } from "../../../store/store";
import { MenuHeader } from "../../../ui/menuBar/MenuHeader";
import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import type { EditorRoomItemId, EditorRoomJson } from "../../editorTypes";
import {
  resetTool,
  selectCurrentCampaignInProgress,
  selectTool,
} from "../../slice/levelEditorSlice";
import { TargetOptionsMenuItems } from "./TargetOptionsMenuItems";

export type TargetsToolMenuItemsProps = {
  /**
   * the item the menu is for: one of the targets tool's controllers, or an
   * item they can target - nothing is shown for a menu without an item
   */
  jsonItemId: EditorRoomItemId | undefined;
};

/**
 * the targets tool's menu for an item: for a controller, finishing; for an
 * item they can target, whether they do, and the options they target it with.
 * Nothing while another tool is used
 */
export const TargetsToolMenuItems = ({
  jsonItemId,
}: TargetsToolMenuItemsProps) => {
  const tool = useEditorAppSelector(selectTool);
  const campaign = useEditorAppSelector(selectCurrentCampaignInProgress);

  if (tool.type !== "targets" || jsonItemId === undefined) {
    return null;
  }
  const roomJson = campaign.rooms[tool.roomId] as EditorRoomJson;

  if (tool.controllerItemIds.includes(jsonItemId)) {
    return (
      <>
        <MenuHeader
          label={`${roomJson.items[jsonItemId].type} ‘${jsonItemId}’`}
        />
        <CommandContextMenuItem
          command={{
            type: "action",
            label: "Done editing targets",
            action: () => resetTool(),
          }}
        />
      </>
    );
  }

  // (a menu for an item can outlive it, eg through an undo)
  if (!(jsonItemId in roomJson.items)) {
    return null;
  }
  return (
    <>
      <MenuHeader
        label={`Target ${roomJson.items[jsonItemId].type} ‘${jsonItemId}’`}
      />
      <TargetOptionsMenuItems
        controllers={{
          roomId: tool.roomId,
          controllerItemIds: tool.controllerItemIds,
        }}
        jsonItemId={jsonItemId}
      />
    </>
  );
};
