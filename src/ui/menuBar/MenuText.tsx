import { cn } from "../cn";
import { MenuItemIconSpace } from "./MenuItemIconSpace";

export type MenuTextProps = {
  text: string;
  /** for the text */
  class?: string;
};

/** a line of text within a menu that can't be selected - lined up with the labels of `MenuItem`s */
export const MenuText = ({ text, class: className }: MenuTextProps) => (
  <div class="flex items-center gap-1 px-1 text-pastelBlue">
    <MenuItemIconSpace />
    <span class={cn("text-single-line whitespace-nowrap", className)}>
      {text}
    </span>
  </div>
);
