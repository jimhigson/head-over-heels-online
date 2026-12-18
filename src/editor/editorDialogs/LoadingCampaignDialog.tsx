import { Dialog } from "../../ui/Dialog";
import { DialogPortal } from "../../ui/DialogPortal";
import { LoadingBorder } from "../../ui/LoadingBorder";
import { SpinnerHead, SpinnerHeels } from "../../ui/Spinner";

export const LoadingCampaignDialog = () => (
  <DialogPortal>
    <LoadingBorder />
    <div class="contents no-keyboard-shortcuts">
      <Dialog wide class="scale-editor p-1 !h-min">
        <div class="text-white bg-midRed text-center py-half">
          <span class="text-double-height">Loading campaign...</span>
        </div>
        <div class="flex flex-row justify-center gap-1">
          <SpinnerHead />
          <SpinnerHeels />
        </div>
      </Dialog>
    </div>
  </DialogPortal>
);
