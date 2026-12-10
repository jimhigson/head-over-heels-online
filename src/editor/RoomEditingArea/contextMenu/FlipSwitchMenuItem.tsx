import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import { flipSelectedSwitchItemsInitiallyOn } from "../../slice/levelEditorSlice";
import { useSelectedJsonItems } from "./useSelectedJsonItems";

/**
 * flip the setting the selected switches start at. Shown only when every
 * selected item is a switch
 */
export const FlipSwitchMenuItem = () => {
  const selectedJsonItems = useSelectedJsonItems();

  if (
    selectedJsonItems.length === 0 ||
    !selectedJsonItems.every((item) => item.type === "switch")
  ) {
    return null;
  }

  return (
    <CommandContextMenuItem
      command={{
        type: "action",
        label: "Flip",
        action: () =>
          flipSelectedSwitchItemsInitiallyOn({ timestamp: Date.now() }),
      }}
    />
  );
};
