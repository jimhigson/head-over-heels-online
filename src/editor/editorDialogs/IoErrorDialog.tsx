import { useState } from "preact/hooks";

import type { SaveFailure } from "../../db/campaign";
import { Border } from "../../ui/Border";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { DialogHeader } from "../../ui/DialogHeader";
import { DialogPortal } from "../../ui/DialogPortal";
import type { IoError, LoadFailure } from "../slice/editorSaveSlice";

export type IoErrorDialogProps = {
  ioError: IoError;
  /** force-save, overwriting the newer work (save conflicts only) */
  onForceSave: () => void;
  /** discard local changes and load the latest (save conflicts only) */
  onLoadLatest: () => void;
  /** try the save or load again unchanged */
  onRetry: () => void;
  onClose: () => void;
};

const saveBodyText = (failure: SaveFailure): string => {
  switch (failure.type) {
    case "conflict":
      return failure.latest === undefined ?
          "There's already a newer version than the one you’re trying to save"
        : `There's already a newer version than the one you’re trying to save (v${failure.latest})`;
    case "auth":
      return "You are not signed in - log in and try again.";
    case "network":
      return "Could not reach the server. Check your connection and try again.";
    case "other":
      return failure.message;
    default:
      failure.type satisfies never;
      throw new Error();
  }
};

const loadBodyText = (failure: LoadFailure): string => {
  switch (failure.type) {
    case "tooNew":
      return "This version of the campaign is too new for this version of the editor.";
    case "noVersionInFormat":
      return "This campaign has no version in this editor’s format. Use ‘old versions’ in the list of campaigns to choose which to open.";
    case "other":
      return failure.message;
    default:
      failure.type satisfies never;
      throw new Error();
  }
};

const isRetryable = (ioError: IoError): boolean =>
  ioError.type === "saveFailed" ?
    ioError.failure.type === "network" || ioError.failure.type === "other"
  : ioError.failure.type === "other";

/** a save or load of the campaign that failed, and what can be done about it */
export const IoErrorDialog = ({
  ioError,
  onForceSave,
  onLoadLatest,
  onRetry,
  onClose,
}: IoErrorDialogProps) => {
  // the force-save needs two clicks - the label flips to "are you sure?" first
  const [confirmingForce, setConfirmingForce] = useState(false);
  const heading = ioError.type === "saveFailed" ? "Save failed" : "Load failed";

  return (
    <DialogPortal>
      <Border class="scale-editor" scrim />
      <div class="contents no-keyboard-shortcuts">
        <Dialog
          small
          ariaLabel={heading}
          // wide enough to read, however few buttons there are:
          class="scale-editor p-1 !h-min min-w-24"
        >
          <DialogHeader>{heading}</DialogHeader>
          <span class="text-multi-line text-lightGrey pt-1">
            {ioError.type === "saveFailed" ?
              saveBodyText(ioError.failure)
            : loadBodyText(ioError.failure)}
          </span>
          <div class="flex gap-1 justify-end text-white mt-1">
            <Button class="px-1 py-half" onClick={onClose} aria-label="Cancel">
              Cancel
            </Button>
            {ioError.type === "saveFailed" &&
              ioError.failure.type === "conflict" && (
                <>
                  <Button
                    class="px-1 py-half"
                    onClick={onLoadLatest}
                    aria-label="Load the latest version, discarding my changes"
                  >
                    Load latest (discard my changes)
                  </Button>
                  <Button
                    class="px-1 py-half bg-midRed"
                    onClick={() =>
                      confirmingForce ? onForceSave() : setConfirmingForce(true)
                    }
                    aria-label="Force save, overwriting newer work"
                  >
                    {confirmingForce ?
                      "Click again to confirm overwrite"
                    : "Force save (overwrite newer work)"}
                  </Button>
                </>
              )}
            {isRetryable(ioError) && (
              <Button
                class="px-1 py-half bg-midRed text-moss"
                onClick={onRetry}
                aria-label={
                  ioError.type === "saveFailed" ?
                    "Retry the save"
                  : "Retry the load"
                }
              >
                Retry
              </Button>
            )}
          </div>
        </Dialog>
      </div>
    </DialogPortal>
  );
};
