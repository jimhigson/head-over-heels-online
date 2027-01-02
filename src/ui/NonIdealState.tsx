import type { ComponentChildren } from "preact";
import type { CSSProperties } from "preact/compat";

import type { AnimatedTextureTailwindClass } from "../sprites/spritesheet/spritesheetData/TextureTailwindClass";

type NonIdealStateProps = {
  text: string;
  class?: string;
  style?: CSSProperties;
  /**
   * more about what is wrong, shown under the text
   */
  children?: ComponentChildren;
};

export const NonIdealState = ({
  text,
  class: className,
  style,
  children,
}: NonIdealStateProps) => (
  <div
    class={`flex flex-col h-full items-center justify-center gap-y-1${className ? ` ${className}` : ""}`}
    style={style}
  >
    <span
      class={`sprite ${"texture-animated-dalek" satisfies AnimatedTextureTailwindClass}`}
    />
    <span class="text-single-line">{text}</span>
    {children}
  </div>
);
