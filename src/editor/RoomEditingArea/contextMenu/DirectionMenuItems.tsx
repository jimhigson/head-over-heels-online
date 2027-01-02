import { setSelectedItemsDirection } from "../../slice/levelEditorSlice";
import { ConfigFieldSwitchMenuItem } from "./ConfigFieldSwitchMenuItem";
import { useSelectedItemsDirection } from "./useSelectedItemsDirection";

/**
 * Direction switch for the selection, shown as arrows. Hidden unless every
 * selected item has a direction that can be changed
 */
export const DirectionMenuItems = () => {
  const maybeSelectedItemsDirection = useSelectedItemsDirection();

  if (maybeSelectedItemsDirection === undefined) {
    return null;
  }
  const { supportedDirections, direction } = maybeSelectedItemsDirection;

  return (
    <ConfigFieldSwitchMenuItem
      field="direction"
      listedValues={supportedDirections}
      // a mixed selection shows no direction:
      value={direction}
      action={(newDirection) =>
        setSelectedItemsDirection({
          direction: newDirection,
          timestamp: Date.now(),
        })
      }
    />
  );
};
