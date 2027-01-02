import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import { useTeleporterDestinationCommand } from "./useTeleporterDestinationCommand";

/**
 * choose where the selected teleporters lead. Hidden unless all are teleporters
 */
export const TeleporterDestinationMenuItem = () => {
  const maybeCommand = useTeleporterDestinationCommand();

  return maybeCommand === undefined ? null : (
      <CommandContextMenuItem command={maybeCommand} />
    );
};
