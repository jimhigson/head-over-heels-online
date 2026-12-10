import nanoEqual from "nano-equal";

import type { EditorCommandDispatchable } from "../../commands/EditorCommand";
import { configFieldLabel, listedValueLabels } from "../../configValueLabel";
import { SwitchMenuItem } from "./SwitchMenuItem";

export type ConfigFieldSwitchMenuItemProps<Value> = {
  /**
   * the config field the switch sets, which its label is made from
   */
  field: string;
  /**
   * words after the field's name in the label, eg "for on"
   */
  qualifier?: string;
  /**
   * to tell the item from others with the same label
   */
  valueScope?: string;
  /**
   * in the order the switch cycles them - undefined for leaving the value out
   */
  listedValues: readonly Value[];
  /**
   * shown as none of the listed values where it isn't one, eg for items with
   * a mix of values
   */
  value: unknown;
  action: (value: Value) => EditorCommandDispatchable;
};

/**
 * a switch in a right-click menu between a config field's listed values,
 * labelled from the field and the values
 */
export const ConfigFieldSwitchMenuItem = <Value,>({
  field,
  qualifier,
  valueScope,
  listedValues,
  value,
  action,
}: ConfigFieldSwitchMenuItemProps<Value>) => {
  // the labels are the switch's values, since listed values can be objects:
  const valueLabels = listedValueLabels(listedValues);
  const listedIndex = listedValues.findIndex((listedValue) =>
    nanoEqual(listedValue, value),
  );
  return (
    <SwitchMenuItem
      label={configFieldLabel(field, qualifier)}
      valueScope={valueScope}
      values={valueLabels}
      value={listedIndex === -1 ? undefined : valueLabels[listedIndex]}
      action={(valueLabel) =>
        action(listedValues[valueLabels.indexOf(valueLabel)])
      }
    />
  );
};
