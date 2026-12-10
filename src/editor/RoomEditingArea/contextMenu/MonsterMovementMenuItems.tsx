import {
  getTypeOrValue,
  type TypeOrValue,
} from "../../../model/json/getTypeOrValue";
import { monsterMovementNames } from "../../../model/json/MonsterJsonConfig";
import type { JsonMovement } from "../../../model/json/utilityJsonConfigTypes";
import { useEditorAppSelector } from "../../../store/store";
import { kebabToSpaced } from "../../../utils/casing";
import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedMonstersMovement,
} from "../../slice/levelEditorSlice";

/**
 * Movement switch for a selection of monsters, between the movements valid for
 * every selected monster (the intersection). Hidden unless the selection is
 * entirely monsters with a choice of movement.
 */
export const MonsterMovementMenuItems = () => {
  const selectedJsonItemIds = useEditorAppSelector(
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  );
  const roomJson = useEditorAppSelector(selectCurrentCommittedRoomJson);

  const items = selectedJsonItemIds
    .map((id) => roomJson.items[id])
    .filter((item) => item !== undefined);

  // one list of allowed movements per selected monster, in selection order:
  const supportedPerSelectedMonster: (readonly TypeOrValue<JsonMovement>[])[] =
    [];
  const currents = new Set<TypeOrValue<JsonMovement>>();
  for (const item of items) {
    if (item.type !== "monster") {
      // not an all-monsters selection:
      return null;
    }
    supportedPerSelectedMonster.push(monsterMovementNames[item.config.which]);
    currents.add(getTypeOrValue(item.config.movement));
  }

  if (supportedPerSelectedMonster.length === 0) {
    return null;
  }

  // movements valid for every selected monster:
  const movementsIntersection = supportedPerSelectedMonster.reduce(
    (acc, supported) => acc.filter((movement) => supported.includes(movement)),
  );

  // undefined (shown as mixed) unless every selected monster has the same movement:
  const movementToShowAsCurrent =
    currents.size === 1 ?
      movementsIntersection.find((movement) => currents.has(movement))
    : undefined;

  if (movementsIntersection.length < 2) {
    return null;
  }

  return (
    <CommandContextMenuItem
      command={{
        type: "setting",
        label: "Movement",
        values: movementsIntersection,
        valueLabels: movementsIntersection.map(kebabToSpaced),
        value: movementToShowAsCurrent,
        action: (movement) =>
          setSelectedMonstersMovement({ movement, timestamp: Date.now() }),
      }}
    />
  );
};
