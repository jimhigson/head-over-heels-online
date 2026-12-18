import type { ComponentChildren } from "preact";

import { useEditorAppSelector } from "../../store/store";
import { ToolbarButton } from "../toolbar/buttons/ToolbarButton";
import { useIsLoggedIn } from "../toolbar/useSupabaseUser";
import type { EditorCommand } from "./EditorCommand";
import { runCommand } from "./runCommand";
import { selectCommandIsActive } from "./selectCommandIsActive";
import { selectCommandIsAvailable } from "./selectCommandIsAvailable";

export type CommandToolbarButtonProps = {
  command: EditorCommand;
  /** in place of the command's own tooltip, eg to say what undo would undo */
  tooltipContent?: ComponentChildren;
  /** called once the command has run, and finished if it takes time */
  onClick?: () => void;
  small?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
};

/** a command as a toolbar button */
export const CommandToolbarButton = ({
  command,
  tooltipContent,
  onClick,
  small = false,
  onMouseEnter,
  onMouseLeave,
}: CommandToolbarButtonProps) => {
  const isActive = useEditorAppSelector(
    (state) => selectCommandIsActive(command, state) ?? false,
  );
  const isLoggedIn = useIsLoggedIn();
  const isAvailable = useEditorAppSelector((state) =>
    selectCommandIsAvailable(command, state, isLoggedIn),
  );

  return (
    <ToolbarButton
      ariaLabel={command.label}
      class={command.toolbarClass}
      isCurrentTool={isActive}
      disabled={!isAvailable}
      shortcutKeys={command.shortcutKeys}
      small={small}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      tooltipContent={tooltipContent ?? command.tooltipContent}
      onClick={async () => {
        await runCommand(command);
        onClick?.();
      }}
    >
      {command.icon}
    </ToolbarButton>
  );
};
