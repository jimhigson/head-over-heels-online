import type { ComponentChildren } from "preact";

export type MenuItemIconSpaceProps = {
  /** the icon, centred in the space - wider ones spill out evenly either side */
  children?: ComponentChildren;
  /**
   * widen to fit what is in the space, eg several icons, moving the label along
   */
  growsToFit?: boolean;
};

/** where a menu item's icon goes, so labels line up whether or not they have one */
export const MenuItemIconSpace = ({
  children,
  growsToFit = false,
}: MenuItemIconSpaceProps) => (
  <span
    class={`${growsToFit ? "min-w-[calc(var(--block)*1.5)]" : "w-[calc(var(--block)*1.5)]"} shrink-0 flex items-center justify-center`}
  >
    {children}
  </span>
);
