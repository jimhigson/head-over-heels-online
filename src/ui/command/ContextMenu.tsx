import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef } from "preact/hooks";

import { CssUpscaleVariables } from "../../game/components/CssUpscaleVariables";
import type { Xy } from "../../utils/vectors/vectors";
import { Command, type CommandProps } from "./Command";
import { CommandList } from "./CommandList";

export type ContextMenuProps = {
  open: boolean;
  onClose: () => void;
  /**
   * returns what the menu opens beside: an element, or a point in viewport
   * (client) pixels
   */
  anchor: () => HTMLElement | Xy;
  /** optional content shown above the items, separated by a divider */
  header?: ComponentChildren;
  /** sees every keydown in the menu first, before it is acted on */
  onKeyDown?: CommandProps["onKeyDown"];
  children?: ComponentChildren;
};

/**
 * A menu that floats beside an element, or at an arbitrary point on screen (eg,
 * the mouse cursor), built on the same Command primitives as the rest of the
 * app. Shown as a native popover in the top layer, so the browser handles Escape
 * and light dismiss. A point is given an invisible element to anchor to, so css
 * anchor positioning keeps the menu in the viewport either way.
 */
export const ContextMenu = ({
  open,
  onClose,
  anchor,
  header,
  onKeyDown,
  children,
}: ContextMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const pointRef = useRef<HTMLDivElement>(null);

  // layout effect (not effect) so the menu is positioned before the browser
  // paints, otherwise it can flash for one frame at a default position:
  useLayoutEffect(() => {
    const el = ref.current;
    const pointEl = pointRef.current;
    if (!open || el === null || pointEl === null) {
      return;
    }
    const opensBeside = anchor();
    const isPoint = !(opensBeside instanceof HTMLElement);
    if (isPoint) {
      pointEl.style.left = `${opensBeside.x}px`;
      pointEl.style.top = `${opensBeside.y}px`;
    }
    // the source of a popover is its anchor:
    el.showPopover({ source: isPoint ? pointEl : opensBeside });
    // so the keyboard drives the menu straight away:
    el.querySelector<HTMLElement>("[data-command-root]")?.focus();
  }, [open, anchor]);

  if (!open) {
    return null;
  }

  return (
    <>
      <div
        ref={pointRef}
        aria-hidden="true"
        class="fixed size-0 pointer-events-none"
      />
      {/* CssUpscaleVariables wraps the popover from outside: custom properties
          inherit through the DOM tree (top layer included), so --block/--scale
          resolve for the popover's own drop shadow */}
      <CssUpscaleVariables scaleFactor={2}>
        <div
          ref={ref}
          popover="auto"
          // keys pressed in the menu are for it, not the app's shortcuts:
          class="popover-point drop-shadow-oneBlock border-shadow outline-none no-keyboard-shortcuts overflow-hidden"
          onToggle={(e) => {
            if (e.newState === "closed") {
              onClose();
            }
          }}
        >
          <Command
            onClose={onClose}
            onKeyDown={onKeyDown}
            data-command-root=""
            tabIndex={-1}
            // the popover's height limit, so the list scrolls within it:
            class="outline-none max-h-[inherit]"
          >
            {header !== undefined && (
              <div class="border-b px-1 pb-1">{header}</div>
            )}
            <CommandList>{children}</CommandList>
          </Command>
        </div>
      </CssUpscaleVariables>
    </>
  );
};
