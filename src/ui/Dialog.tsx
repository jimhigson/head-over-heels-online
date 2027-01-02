"use client";

import type { ComponentChildren, Ref } from "preact";
import { extendTailwindMerge } from "tailwind-merge";

import type { DialogId } from "../game/components/dialogs/menuDialog/DialogId";

/**
 * merges tailwind classes, where a `max-w-*` given later replaces our own
 * `max-w-widestDialog`, which tailwind-merge doesn't know is a max width
 */
const twMergeDialog = extendTailwindMerge({
  extend: { classGroups: { "max-w": [{ "max-w": ["widestDialog"] }] } },
});

export type DialogProps = {
  children?: ComponentChildren;
  class?: string;
  closed?: boolean;
  // if true, css classes will be given to make the dialog only
  // a little less tall than the page. Otherwise, it will be the
  // scaled height of a zx spectrum resolution
  tall?: boolean;
  wide?: boolean;
  /** if true, css classes will be given to make the dialog full screen (no border) */
  fullScreen?: boolean;
  /** if small, will be as small as it can be to fit the content */
  small?: boolean;
  /** click (or tap) handler for anywhere on the div; usually for closing the dialog */
  onClick?: (e: MouseEvent) => void;
  ref?: Ref<HTMLDialogElement>;
  /** allows visual regression tests to know which dialog is being shown */
  dialogId?: DialogId;
  /** accessible name for the dialog region (its heading is sprite text) */
  ariaLabel?: string;
};

const getDialogClassName = (
  tall: boolean,
  wide: boolean,
  fullScreen: boolean,
  small: boolean,
  className?: string,
) => {
  return twMergeDialog(
    "fixed " +
      // px-0: put scroll bar on menu items up against the edge of the dialog
      "p-1 px-0 " +
      "m-0 " + //override dialog (no reset for dialogs in tw3, not needed in tw4)
      "z-dialog " +
      (small ? "h-min w-min "
      : fullScreen ?
        "h-full portrait-rot:h-fullScrW w-full portrait-rot:w-fullScrH "
        // h-zx shouldn't apply when not fullscreen
      : (tall ? "h-tallDialog portrait-rot:h-wideDialog " : "h-zx ") +
        (wide ?
          "w-wideDialog portrait-rot:w-tallDialog max-w-widestDialog "
        : "w-zx ")) +
      // centre the dialog:
      "left-[50%] top-[50%] translate-y-[-50%] translate-x-[-50%] " +
      // even without fullscreen, take up full screen width at the lowest res, possibly transverse:
      "resHandheld:h-full portrait-rot:resHandheld:h-fullScrW resHandheld:w-full portrait-rot:resHandheld:w-fullScrH resHandheld:py-0 " +
      "portrait-rot:rotate-90 " +
      // single-line leading is the default for real-font text; multi-line text
      // opts in via text-multi-line
      "text-single-line flex flex-col gap-y-1 " +
      className,
  );
};

export const Dialog = ({
  children,
  class: className,
  onClick,
  tall = false,
  wide = false,
  fullScreen = false,
  small = false,
  ref,
  dialogId,
  ariaLabel,
}: DialogProps) => {
  return (
    <dialog
      ref={ref}
      aria-label={ariaLabel}
      class={getDialogClassName(tall, wide, fullScreen, small, className)}
      onClick={onClick}
      data-dialog-id={dialogId}
    >
      {children}
    </dialog>
  );
};
