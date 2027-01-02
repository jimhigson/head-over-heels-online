import { isItemTypeWithConfigField } from "../../../../model/json/itemConfigEnumerableValuesTable";
import type { JsonItemType } from "../../../../model/json/JsonItem";
import { emptyArray } from "../../../../utils/empty";
import { useSelectedJsonItems } from "../../contextMenu/useSelectedJsonItems";
import { BooleanConfigFieldSwitch } from "./BooleanConfigFieldSwitch";
import { DirectionSwitch } from "./DirectionSwitch";
import { FloorTypeButtons } from "./FloorTypeButtons";
import { TeleporterDestinationButton } from "./TeleporterDestinationButton";

type MainConfigField = "direction" | "disabled" | "initiallyOn";

/**
 * the config fields that matter most for a type of item
 */
const mainConfigFields = (
  itemType: JsonItemType,
): readonly MainConfigField[] =>
  itemType === "conveyor" || itemType === "lamp" ? ["direction", "disabled"]
  : itemType === "lift" ? ["direction"]
  : itemType === "switch" ? ["initiallyOn"]
    // monsters and moving platforms:
  : isItemTypeWithConfigField(itemType, "locomotion") ? ["disabled"]
  : emptyArray;

/**
 * the main settings of the items selected in the active open room, showing only
 * those that all of them have
 */
export const ItemSettingButtons = () => {
  const selectedJsonItems = useSelectedJsonItems();
  const isMainForAll = (field: MainConfigField) =>
    selectedJsonItems.every(({ type }) =>
      mainConfigFields(type).includes(field),
    );

  return (
    <>
      <TeleporterDestinationButton />
      {isMainForAll("direction") && <DirectionSwitch />}
      {isMainForAll("disabled") && (
        <BooleanConfigFieldSwitch field="disabled" />
      )}
      {isMainForAll("initiallyOn") && (
        <BooleanConfigFieldSwitch field="initiallyOn" />
      )}
      <FloorTypeButtons />
    </>
  );
};
