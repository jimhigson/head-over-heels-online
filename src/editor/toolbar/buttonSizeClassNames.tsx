import { twClass } from "../../utils/twClass.tsx" with { type: "macro" };

// want to fit into the block grid with an outline, so 3blocks minus one (scales) pixel
export const buttonSizeClassNames =
  "h-[calc(3*var(--block)-1px*var(--scale))] w-[calc(3*var(--block)-1px*var(--scale))]";
/** the height of a small button, for things that sit in a row with them */
export const buttonSmallHeightClassNames =
  "h-[calc(2*var(--block)-1px*var(--scale))]";
/**
 * for a switch that sits in a row with small buttons, to be as tall as them
 */
export const switchSmallHeightClassNames =
  "items-center [&_label]:py-0 [&_button]:h-[calc(2*var(--block)-1px*var(--scale))] [&_button]:py-0";
export const buttonSmallSizeClassNames =
  "h-[calc(2*var(--block)-1px*var(--scale))] w-[calc(2*var(--block)-1px*var(--scale))]";
export const buttonSpriteRevertColourClasses = twClass(
  "[button:not([data-selected=true]):not(:hover)_&]:sprite-revert-to-two-tone-dim [[cmdk-item]:not([data-selected=true])_&]:sprite-revert-to-two-tone-dim",
);
