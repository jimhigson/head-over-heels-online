import { CommandToolbarButton } from "../../../commands/CommandToolbarButton";
import { useTeleporterDestinationCommand } from "../../contextMenu/useTeleporterDestinationCommand";

/**
 * a button to choose where the selected teleporters lead. Hidden unless
 * teleporters are all that is selected
 */
export const TeleporterDestinationButton = () => {
  const maybeCommand = useTeleporterDestinationCommand();

  return maybeCommand === undefined ? null : (
      <CommandToolbarButton small command={maybeCommand} />
    );
};
