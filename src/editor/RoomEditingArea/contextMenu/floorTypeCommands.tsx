import type { FloorType } from "../../../model/json/ItemConfigMap";
import { keys } from "../../../utils/entries";
import type { ActionCommand } from "../../commands/EditorCommand";
import type { EditorJsonItem } from "../../editorTypes";
import { setSelectedFloorsType } from "../../slice/levelEditorSlice";

const floorTypeLabels = {
  deadly: "Make deadly",
  standable: "Make standable",
  none: "Make fallable",
} as const satisfies Record<FloorType, string>;

/**
 * the commands to change the selected floors to each type that they aren't all
 * already
 */
export const floorTypeCommands = (
  selectedFloorConfigs: EditorJsonItem<"floor">["config"][],
): ActionCommand[] =>
  keys(floorTypeLabels)
    .filter(
      (floorType) =>
        !selectedFloorConfigs.every(
          (floorConfig) => floorConfig.floorType === floorType,
        ),
    )
    .map((floorType) => ({
      type: "action",
      label: floorTypeLabels[floorType],
      icon: <span class="text-single-line">{floorTypeLabels[floorType]}</span>,
      toolbarClass: "w-auto px-1",
      action: () => setSelectedFloorsType({ floorType, timestamp: Date.now() }),
    }));
