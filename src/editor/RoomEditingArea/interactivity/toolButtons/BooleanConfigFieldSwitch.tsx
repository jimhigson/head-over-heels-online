import type {
  EnumerableConfigField,
  ListedConfigValue,
} from "../../../../model/json/itemConfigEnumerableValuesTable";
import { useAppDispatch } from "../../../../store/hooks";
import { SwitchN } from "../../../../ui/Switch";
import { configFieldLabel, listedValueLabels } from "../../../configValueLabel";
import { setSelectedItemsConfigField } from "../../../slice/levelEditorSlice";
import { switchSmallHeightClassNames } from "../../../toolbar/buttonSizeClassNames";
import { useSelectedItemsConfigField } from "../../contextMenu/useSelectedItemsConfigField";

/**
 * a config field that is true or false
 */
type BooleanConfigField = {
  [Field in EnumerableConfigField]: ListedConfigValue<Field> extends (
    boolean | undefined
  ) ?
    Field
  : never;
}[EnumerableConfigField];

export type BooleanConfigFieldSwitchProps = {
  /**
   * the config field set, which also gives the switch its label
   */
  field: BooleanConfigField;
};

/**
 * a switch for the selected items' value of a true or false config field.
 * Hidden unless every selected item has the field
 */
export const BooleanConfigFieldSwitch = ({
  field,
}: BooleanConfigFieldSwitchProps) => {
  const dispatch = useAppDispatch();
  const maybeSelectedItemsConfigField = useSelectedItemsConfigField(field);

  if (maybeSelectedItemsConfigField === undefined) {
    return null;
  }
  const { listedValues, values } = maybeSelectedItemsConfigField;
  const label = configFieldLabel(field);
  const offeredValues = listedValues.filter(
    (listedValue) => listedValue !== undefined,
  );

  return (
    <SwitchN
      class={switchSmallHeightClassNames}
      label={label}
      ariaLabel={label}
      values={offeredValues}
      valueLabels={listedValueLabels(offeredValues)}
      // undefined (shown as mixed) unless every selected item has the same value:
      value={offeredValues.find((offeredValue) =>
        values.every((value) => value === offeredValue),
      )}
      onChange={(value) => {
        dispatch(
          setSelectedItemsConfigField({ field, value, timestamp: Date.now() }),
        );
      }}
    />
  );
};
