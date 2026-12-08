import { useState } from "preact/hooks";

const noneText = "∞";

/**
 * the value typed, or undefined if it isn't one: empty for no value, and
 * `noneText` for null
 */
const parsedValue = (
  text: string,
  allowsNone: boolean,
): { value: null | number | undefined } | undefined => {
  const trimmedText = text.trim();
  if (trimmedText === "") {
    return { value: undefined };
  }
  if (allowsNone && trimmedText === noneText) {
    return { value: null };
  }
  const value = Number(trimmedText);
  return Number.isFinite(value) ? { value } : undefined;
};

const valueText = (value: null | number | undefined) =>
  value === undefined ? ""
  : value === null ? noneText
  : String(value);

export type MenuNumberInputProps = {
  ariaLabel: string;
  /**
   * undefined for no value, which the input shows as empty
   */
  value: null | number | undefined;
  /**
   * null is typed as ∞, only when allowsNone
   */
  onChange: (value: null | number | undefined) => void;
  /**
   * whether null can be typed, as ∞
   */
  allowsNone?: boolean;
  /**
   * shown while empty
   */
  placeholder?: string;
};

/**
 * a number typed into a menu item, taken on enter or leaving the input. Keys
 * typed into it are kept from the menu, except escape, which still closes it
 */
export const MenuNumberInput = ({
  ariaLabel,
  value,
  onChange,
  allowsNone = false,
  placeholder,
}: MenuNumberInputProps) => {
  const [editedText, setEditedText] = useState<string | undefined>(undefined);
  const text = editedText ?? valueText(value);
  const parsed = parsedValue(text, allowsNone);

  const take = () => {
    if (parsed !== undefined && parsed.value !== value) {
      onChange(parsed.value);
    }
    setEditedText(undefined);
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={ariaLabel}
      aria-invalid={parsed === undefined}
      value={text}
      placeholder={placeholder}
      size={Math.max(text.length, placeholder?.length ?? 0, 2)}
      spellcheck={false}
      // typing a number isn't pressing the editor's shortcut keys:
      class="no-keyboard-shortcuts text-single-line bg-transparent outline-none underline text-right aria-invalid:text-midRed"
      onInput={(inputEvent) => setEditedText(inputEvent.currentTarget.value)}
      onKeyDown={(keyboardEvent) => {
        if (keyboardEvent.key === "Escape") {
          return;
        }
        // the menu's keys (arrows, enter) are for moving in the input here:
        keyboardEvent.stopPropagation();
        if (keyboardEvent.key === "Enter") {
          take();
        }
      }}
      onBlur={take}
    />
  );
};
