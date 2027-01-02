import { sceneryNames } from "../../../sprites/planets";
import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import { setSelectedFloorsScenery } from "../../slice/levelEditorSlice";
import { ConfigFieldSwitchMenuItem } from "./ConfigFieldSwitchMenuItem";
import { floorTypeCommands } from "./floorTypeCommands";
import { useSelectedFloorConfigs } from "./useSelectedFloorConfigs";

/**
 * floor type changes for a selection of floors - each type not every selected
 * floor already has - and, when all are standable, a scenery switch
 */
export const FloorMenuItems = () => {
  const maybeFloorConfigs = useSelectedFloorConfigs();

  if (maybeFloorConfigs === undefined) {
    return null;
  }

  const standableSceneries = maybeFloorConfigs
    .map((floorConfig) =>
      floorConfig.floorType === "standable" ? floorConfig.scenery : undefined,
    )
    .filter((scenery) => scenery !== undefined);

  return (
    <>
      {floorTypeCommands(maybeFloorConfigs).map((command) => (
        <CommandContextMenuItem key={command.label} command={command} />
      ))}
      {standableSceneries.length === maybeFloorConfigs.length && (
        <ConfigFieldSwitchMenuItem
          field="scenery"
          listedValues={sceneryNames}
          // undefined (shown as mixed) unless every selected floor has the same scenery:
          value={
            new Set(standableSceneries).size === 1 ?
              standableSceneries[0]
            : undefined
          }
          action={(scenery) =>
            setSelectedFloorsScenery({ scenery, timestamp: Date.now() })
          }
        />
      )}
    </>
  );
};
