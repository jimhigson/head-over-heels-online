import type { Ref } from "preact";
import { twMerge } from "tailwind-merge";

import { BlockyMarkdown } from "../../../../BlockyMarkdown";

export type MarkdownScrollAreaProps = {
  markdown: string;
  onClick?: () => void;
  ref?: Ref<HTMLDivElement>;
  class?: string;
};

/**
 * the text of a scroll, or of a page of the manual, which scrolls if it is too
 * long to fit
 */
export const MarkdownScrollArea = ({
  markdown,
  onClick,
  ref,
  class: className,
}: MarkdownScrollAreaProps) => (
  <div
    class={twMerge(
      "overflow-y-scroll h-full " +
        "scrollbar scrollbar-w-1 pl-1 pt-1 " +
        "text-shadow zx:text-zxWhite toppy:text-toppyCool4 " +
        "scrollbar-thumb-midRed scrollbar-track-highlightBeige " +
        "zx:scrollbar-thumb-zxCyanDimmed zx:scrollbar-track-zxCyan " +
        "toppy:scrollbar-thumb-toppyCool3 toppy:scrollbar-track-toppyCool1 " +
        "mobile:px-3",
      className,
    )}
    ref={ref}
    onClick={onClick}
  >
    <BlockyMarkdown markdown={markdown} />
  </div>
);
