import type { ComponentChildren } from "preact";

import { Button } from "./Button";
import { cn } from "./cn";
import type { ShortcutKeys } from "./useKeyboardShortcut";

export type OkOrCancelProps = {
  onOk: () => void;
  okText?: string;
  /**
   * accessible name for the ok button, if more is to be said than its text
   */
  okAriaLabel?: string;
  /**
   * for the ok button, eg its colour
   */
  okClass?: string;
  okDisabled?: boolean;
  /**
   * shown in the ok button's tooltip - pressing them is listened for elsewhere
   */
  okShortcutKeys?: ShortcutKeys;
  /**
   * with none, there is only an ok button
   */
  onCancel?: () => void;
  cancelText?: string;
  /**
   * focus the cancel button, or the ok button if it is the only one
   */
  autoFocus?: boolean;
  /**
   * anything else to go in the row, at the start of it
   */
  children?: ComponentChildren;
  class?: string;
};

/**
 * the row of buttons at the bottom of a dialog, to accept or cancel it
 */
export const OkOrCancel = ({
  onOk,
  okText = "OK",
  okAriaLabel = okText,
  okClass,
  okDisabled = false,
  okShortcutKeys,
  onCancel,
  cancelText = "Cancel",
  autoFocus = false,
  children,
  class: className,
}: OkOrCancelProps) => (
  <div
    class={cn(
      "flex flex-wrap gap-1 justify-end text-white items-center",
      className,
    )}
  >
    {children !== undefined && <div class="flex gap-1 mr-auto">{children}</div>}
    {onCancel !== undefined && (
      <Button
        aria-label={cancelText}
        onClick={onCancel}
        class="px-1 py-half self-stretch"
        autoFocus={autoFocus}
      >
        <span class="text-single-line">{cancelText}</span>
      </Button>
    )}
    <Button
      aria-label={okAriaLabel}
      onClick={onOk}
      disabled={okDisabled}
      shortcutKeys={okShortcutKeys}
      class={cn("bg-midRed px-1 py-half", okClass)}
      autoFocus={autoFocus && onCancel === undefined}
    >
      <span class="text-single-line">{okText}</span>
    </Button>
  </div>
);
