import { isItemTypeWithConfigField } from "../../../../model/json/itemConfigEnumerableValuesTable";
import type { JsonItemType } from "../../../../model/json/JsonItem";
import { useAppDispatch } from "../../../../store/hooks";
import { SwitchN } from "../../../../ui/Switch";
import { setSelectedItemsConfigField } from "../../../slice/levelEditorSlice";
import { switchSmallHeightClassNames } from "../../../toolbar/buttonSizeClassNames";
import { useSelectedJsonItems } from "../../contextMenu/useSelectedJsonItems";

/**
 * how an item can be when its room is entered, and the config field that says so
 */
type StartSetting = {
  /**
   * left out of the config means false
   */
  field: "disabled" | "initiallyOn";
  /**
   * in the order the switch cycles them
   */
  values: readonly [boolean, boolean];
  valueLabels: readonly [string, string];
  /**
   * shown before the value, where it doesn't say enough by itself
   */
  label?: string;
  tooltipContent: string;
};

const startsOnOrOff: StartSetting = {
  field: "disabled",
  values: [false, true],
  valueLabels: ["on", "off"],
  label: "Starts",
  tooltipContent: "Whether it’s on or off when the room is entered",
};
const startsAwakeOrAsleep: StartSetting = {
  field: "disabled",
  values: [false, true],
  valueLabels: ["awake", "asleep"],
  tooltipContent: "Whether it’s awake or asleep when the room is entered",
};
const startsMovingOrStopped: StartSetting = {
  field: "disabled",
  values: [false, true],
  valueLabels: ["moving", "stopped"],
  tooltipContent: "Whether it’s moving or stopped when the room is entered",
};
const switchStartsOnOrOff: StartSetting = {
  field: "initiallyOn",
  values: [true, false],
  valueLabels: ["on", "off"],
  label: "Starts",
  tooltipContent: "Whether it’s on or off when the room is entered",
};

const startSettingFor = (itemType: JsonItemType): StartSetting | undefined =>
  itemType === "switch" ? switchStartsOnOrOff
  : itemType === "conveyor" || itemType === "lamp" ? startsOnOrOff
  : itemType === "movingPlatform" ? startsMovingOrStopped
    // only monsters and moving platforms move themselves:
  : isItemTypeWithConfigField(itemType, "locomotion") ? startsAwakeOrAsleep
  : undefined;

/**
 * a switch for how the selected items start, eg monsters awake or asleep. Hidden
 * unless all of them start in the same ways
 */
export const StartsSwitch = () => {
  const dispatch = useAppDispatch();
  const selectedJsonItems = useSelectedJsonItems();

  const [firstItem] = selectedJsonItems;
  if (firstItem === undefined) {
    return null;
  }
  const maybeStartSetting = startSettingFor(firstItem.type);
  if (
    maybeStartSetting === undefined ||
    selectedJsonItems.some(
      ({ type }) => startSettingFor(type) !== maybeStartSetting,
    )
  ) {
    return null;
  }
  const { field, values, valueLabels, label, tooltipContent } =
    maybeStartSetting;

  return (
    <SwitchN
      class={switchSmallHeightClassNames}
      label={label}
      ariaLabel="Starts"
      tooltipContent={tooltipContent}
      values={values}
      valueLabels={valueLabels}
      // undefined (shown as mixed) unless every selected item has the same value:
      value={values.find((startValue) =>
        selectedJsonItems.every(
          ({ config }) =>
            ((config as { [F in typeof field]?: boolean })[field] ?? false) ===
            startValue,
        ),
      )}
      onChange={(value) => {
        dispatch(
          setSelectedItemsConfigField({ field, value, timestamp: Date.now() }),
        );
      }}
    />
  );
};
