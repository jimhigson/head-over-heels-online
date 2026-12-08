import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import { editTargetsOfSelectedItems } from "../../slice/levelEditorSlice";
import { targetersOf } from "../../targetsTool/targetersOf";
import { useSelectedJsonItems } from "./useSelectedJsonItems";

/**
 * choose what the selected switches, buttons, timers or joysticks target, by
 * clicking items in the room. Hidden unless they can all have their targets
 * chosen together
 */
export const EditTargetsMenuItem = () => {
  const selectedJsonItems = useSelectedJsonItems();

  if (targetersOf(selectedJsonItems) === undefined) {
    return null;
  }

  return (
    <CommandContextMenuItem
      command={{
        type: "action",
        label: "Edit targets…",
        action: () => editTargetsOfSelectedItems(),
      }}
    />
  );
};
