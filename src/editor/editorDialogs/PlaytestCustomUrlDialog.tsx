import { useCallback, useEffect, useRef, useState } from "preact/hooks";

import { Border } from "../../ui/Border";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { DialogHeader } from "../../ui/DialogHeader";
import { DialogPortal } from "../../ui/DialogPortal";
import { useKeyboardShortcut } from "../../ui/useKeyboardShortcut";
import { playtestGameUrlFromInput } from "../playtestGameUrlFromInput";

export type PlaytestCustomUrlDialogProps = {
  /**
   * the url the input starts with
   */
  initialUrl: string;
  onGo: (url: string) => void;
  /**
   * called on escape
   */
  onCancel: () => void;
};

/**
 * asks for the url of a game to playtest in
 */
export const PlaytestCustomUrlDialog = ({
  initialUrl,
  onGo,
  onCancel,
}: PlaytestCustomUrlDialogProps) => {
  const [dialogEl, setDialogEl] = useState<HTMLDialogElement | null>(null);
  const dialogRef = useCallback(
    (el: HTMLDialogElement | null) => setDialogEl(el),
    [],
  );
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [url, setUrl] = useState(initialUrl);
  const maybeGameUrl = playtestGameUrlFromInput(url);
  const cannotGo = maybeGameUrl === undefined;

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useKeyboardShortcut(["Escape"], false, onCancel, dialogEl);
  useKeyboardShortcut(
    ["Enter", "NumpadEnter"],
    cannotGo,
    () => onGo(maybeGameUrl!),
    dialogEl,
  );

  return (
    <DialogPortal>
      <Border class="scale-editor" scrim />
      {/* stop window-level shortcuts catching our keypresses that match their shortcuts */}
      <div class="contents no-keyboard-shortcuts">
        <Dialog
          ref={dialogRef}
          wide
          ariaLabel="Playtest at a custom game url"
          class="scale-editor p-1 !h-min"
        >
          <DialogHeader>Playtest at…</DialogHeader>
          <div class="flex gap-1 items-stretch pt-1">
            <input
              ref={inputRef}
              type="url"
              value={url}
              onInput={(inputEvent) => setUrl(inputEvent.currentTarget.value)}
              aria-label="Game url"
              spellcheck={false}
              class="flex-grow bg-metallicBlueHalfbrite text-white placeholder-lightGrey border border-white px-1 py-1 caret-midRed"
              placeholder="https://…"
            />
            <Button
              disabled={cannotGo}
              onClick={() => onGo(maybeGameUrl!)}
              aria-label="Playtest at this url"
              class="px-1 py-half text-white"
            >
              <span class="text-single-line">Go</span>
            </Button>
          </div>
        </Dialog>
      </div>
    </DialogPortal>
  );
};
