import { CommandToolbarButton } from "../../../commands/CommandToolbarButton";
import { floorTypeCommands } from "../../contextMenu/floorTypeCommands";
import { useSelectedFloorConfigs } from "../../contextMenu/useSelectedFloorConfigs";

/**
 * a button to change the selected floors to each type that they aren't all
 * already. Hidden unless floors are all that is selected
 */
export const FloorTypeButtons = () => {
  const maybeFloorConfigs = useSelectedFloorConfigs();

  return maybeFloorConfigs === undefined ? null : (
      <>
        {floorTypeCommands(maybeFloorConfigs).map((command) => (
          <CommandToolbarButton key={command.label} small command={command} />
        ))}
      </>
    );
};
