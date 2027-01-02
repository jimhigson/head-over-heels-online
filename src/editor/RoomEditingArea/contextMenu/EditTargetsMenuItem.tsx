import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import { switchToTargetTool } from "../../slice/levelEditorSlice";
import { itemsListSuitableForTargetsTool } from "../../targetsTool/itemsListSuitableForTargetsTool";
import { useSelectedJsonItems } from "./useSelectedJsonItems";

/**
 * choose what the selected switches, buttons, timers or joysticks target, by
 * clicking items in the room. Hidden unless they can all have their targets
 * chosen together
 */
export const EditTargetsMenuItem = () => {
  const selectedJsonItems = useSelectedJsonItems();

  if (!itemsListSuitableForTargetsTool(selectedJsonItems)) {
    return null;
  }

  return (
    <CommandContextMenuItem
      command={{
        type: "action",
        label: "Edit targets…",
        action: () => switchToTargetTool(),
      }}
    />
  );
};
