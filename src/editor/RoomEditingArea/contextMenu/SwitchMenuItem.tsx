import { editorStore } from "../../../store/store";
import { MenuItem } from "../../../ui/menuBar/MenuItem";
import { SwitchN } from "../../../ui/Switch";
import type { EditorCommandDispatchable } from "../../commands/EditorCommand";

export type SwitchMenuItemProps<TValue extends boolean | string> = {
  label: string;
  /**
   * in the order the switch cycles them
   */
  values: readonly TValue[];
  valueLabels?: readonly string[];
  /**
   * undefined when the items it applies to have a mix of values
   */
  value: TValue | undefined;
  action: (value: TValue) => EditorCommandDispatchable;
};

/**
 * a switch between values in a right-click menu, changed in place with the
 * menu left open
 */
export const SwitchMenuItem = <TValue extends boolean | string>({
  label,
  values,
  valueLabels,
  value,
  action,
}: SwitchMenuItemProps<TValue>) => {
  const change = (newValue: TValue) => editorStore.dispatch(action(newValue));

  return (
    <MenuItem
      label={label}
      keepsMenuOpen
      // choosing the item moves the switch on to its next value:
      onSelect={() => {
        // indexOf gives -1 for undefined, so from mixed the next value is the first:
        const valueIndex = (values as readonly (TValue | undefined)[]).indexOf(
          value,
        );
        change(values[(valueIndex + 1) % values.length]);
      }}
      control={
        <SwitchN
          ariaLabel={label}
          values={values}
          valueLabels={valueLabels}
          value={value}
          onChange={change}
        />
      }
    />
  );
};
