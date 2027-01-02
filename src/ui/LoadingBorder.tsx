"use client";

export type LoadingBorderProps = {
  /**
   * click (or tap) handler for anywhere on the border, eg to go back
   * even while a dialog is opening
   */
  onClick?: (e: MouseEvent) => void;
};

export const LoadingBorder = ({ onClick }: LoadingBorderProps) => (
  <div
    class="fixed inset-0 z-border loading-border zx:zx-loading-border toppy:toppy-loading-border"
    onClick={onClick}
  />
);
