import type { ComponentChildren } from "preact";
import { useCallback, useState } from "preact/hooks";

import { Border } from "../../ui/Border";
import { Dialog } from "../../ui/Dialog";
import { DialogPortal } from "../../ui/DialogPortal";
import { OkOrCancel } from "../../ui/OkOrCancel";
import { useKeyboardShortcut } from "../../ui/useKeyboardShortcut";

export type ConfirmDialogProps = {
  heading: string;
  body: ComponentChildren | string;
  /** with none, the dialog only tells the user something, with one button */
  cancelText?: string;
  /** also called on escape */
  onCancel: () => void;
  okText: string;
  onOk: () => void;
};

export const ConfirmDialog = ({
  heading,
  body,
  cancelText,
  onCancel,
  okText,
  onOk,
}: ConfirmDialogProps) => {
  const [dialogEl, setDialogEl] = useState<HTMLDialogElement | null>(null);
  const dialogRef = useCallback((el: HTMLDialogElement | null) => {
    setDialogEl(el);
    el?.focus();
  }, []);

  useKeyboardShortcut(["Escape"], false, onCancel, dialogEl);
  useKeyboardShortcut(["Enter", "NumpadEnter"], false, onOk, dialogEl);

  return (
    <DialogPortal>
      {/* at dialog z index, so it also covers any dialog this was opened over: */}
      <Border class="scale-editor !z-dialog" scrim />
      <div class="contents no-keyboard-shortcuts">
        <Dialog ref={dialogRef} wide class="scale-editor p-1 !h-min">
          <div class="text-white bg-midRed text-center py-half">
            <span class="text-double-height">{heading}</span>
          </div>
          <div class="text-lightGrey pt-1">
            {typeof body === "string" ?
              <span class="text-multi-line">{body}</span>
            : body}
          </div>
          <OkOrCancel
            class="mt-1"
            okText={okText}
            onOk={onOk}
            cancelText={cancelText}
            onCancel={cancelText === undefined ? undefined : onCancel}
            autoFocus
          />
        </Dialog>
      </div>
    </DialogPortal>
  );
};
