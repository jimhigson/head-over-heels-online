import { useRef } from "preact/hooks";

import { editorStore } from "../../../store/store";
import { MenuItem } from "../../../ui/menuBar/MenuItem";
import type { EditorCommandDispatchable } from "../../commands/EditorCommand";

export type NumberInputMenuItemProps = {
  label: string;
  /**
   * undefined when there is no number, or the items it applies to have a mix
   * of numbers
   */
  value: number | undefined;
  /**
   * given undefined when the input is emptied
   */
  action: (value: number | undefined) => EditorCommandDispatchable;
};

/**
 * a number input in a right-click menu, which may be left empty, changed in
 * place with the menu left open
 */
export const NumberInputMenuItem = ({
  label,
  value,
  action,
}: NumberInputMenuItemProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <MenuItem
      label={label}
      keepsMenuOpen
      onSelect={() => inputRef.current?.focus()}
      control={
        <input
          ref={inputRef}
          type="number"
          aria-label={label}
          value={value ?? ""}
          class="w-[calc(var(--block)*4)] bg-metallicBlueHalfbrite text-pastelBlue zx:bg-zxBlack zx:text-zxBlue toppy:bg-toppyGrey3 toppy:text-toppyCool3 outline-none"
          // keys typed edit the number, rather than move about the menu.
          // Escape still closes it:
          onKeyDown={(keyboardEvent) => {
            if (keyboardEvent.key !== "Escape") {
              keyboardEvent.stopPropagation();
            }
          }}
          // on Enter, or leaving the input:
          onChange={({ currentTarget: { value: typed, valueAsNumber } }) =>
            editorStore.dispatch(
              action(typed === "" ? undefined : valueAsNumber),
            )
          }
        />
      }
    />
  );
};
