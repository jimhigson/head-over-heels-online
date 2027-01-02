import type { ComponentChildren } from "preact";

import { MenuItemIconSpace } from "./MenuItemIconSpace";

export type MenuHeaderProps = {
  label: string;
  /**
   * shown before the label: one icon, or several
   */
  icon?: ComponentChildren;
};

/** a heading within a menu, for the items after it - lined up with their labels */
export const MenuHeader = ({ label, icon }: MenuHeaderProps) => (
  <div class="flex items-center gap-1 px-1 py-half bg-lightGrey text-white">
    <MenuItemIconSpace growsToFit>{icon}</MenuItemIconSpace>
    <span class="text-single-line">{label}</span>
  </div>
);
