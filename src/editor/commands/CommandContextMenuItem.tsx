import { useEditorAppSelector } from "../../store/store";
import { MenuItem } from "../../ui/menuBar/MenuItem";
import type { EditorCommand } from "./EditorCommand";
import { runCommand } from "./runCommand";
import { selectCommandIsAvailable } from "./selectCommandIsAvailable";

export type CommandContextMenuItemProps = {
  command: EditorCommand;
  /**
   * to tell the item from others with the same label
   */
  valueScope?: string;
};

/**
 * a command in a right-click menu, left out while it isn't available
 */
export const CommandContextMenuItem = ({
  command,
  valueScope,
}: CommandContextMenuItemProps) => {
  const isAvailable = useEditorAppSelector((state) =>
    selectCommandIsAvailable(command, state),
  );

  return isAvailable ?
      <MenuItem
        label={command.label}
        icon={command.menuIcon}
        shortcutKeys={command.shortcutKeys}
        valueScope={valueScope}
        onSelect={() => runCommand(command)}
      />
    : null;
};
