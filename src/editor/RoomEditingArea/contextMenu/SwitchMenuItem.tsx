import type { VNode } from "preact";

import type { TextureTailwindClass } from "../../../sprites/spritesheet/spritesheetData/TextureTailwindClass";
import { editorStore } from "../../../store/store";
import { MenuItem } from "../../../ui/menuBar/MenuItem";
import { SwitchN } from "../../../ui/Switch";
import type { EditorCommandDispatchable } from "../../commands/EditorCommand";

export type SwitchMenuItemProps<TValue extends boolean | string> = {
  label: string;
  /**
   * shown before the label: a sprite's texture, or any content
   */
  icon?: TextureTailwindClass | VNode;
  /**
   * coloured as a heading, for the items after it
   */
  isHeading?: boolean;
  /**
   * to tell the item from others with the same label
   */
  valueScope?: string;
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
  icon,
  isHeading = false,
  valueScope,
  values,
  valueLabels,
  value,
  action,
}: SwitchMenuItemProps<TValue>) => {
  const change = (newValue: TValue) => editorStore.dispatch(action(newValue));

  return (
    <MenuItem
      label={label}
      icon={icon}
      isHeading={isHeading}
      valueScope={valueScope}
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
