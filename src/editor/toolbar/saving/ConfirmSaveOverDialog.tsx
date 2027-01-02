import { Border } from "../../../ui/Border";
import { Dialog } from "../../../ui/Dialog";
import { DialogHeader } from "../../../ui/DialogHeader";
import { DialogPortal } from "../../../ui/DialogPortal";
import { OkOrCancel } from "../../../ui/OkOrCancel";

export type ConfirmSaveOverDialogProps = {
  campaignName: string;
  /** the latest version already in the db for this name */
  latest: number;
  onConfirm: () => void;
  onClose: () => void;
};

/**
 * shown when "save as" targets a name the user has already saved - saving
 * stacks a new version on top; nothing is destroyed
 */
export const ConfirmSaveOverDialog = ({
  campaignName,
  latest,
  onConfirm,
  onClose,
}: ConfirmSaveOverDialogProps) => {
  return (
    <DialogPortal>
      <Border class="scale-editor" scrim />
      <div class="contents no-keyboard-shortcuts">
        <Dialog
          small
          ariaLabel="Campaign already exists"
          class="scale-editor p-1 !h-min"
        >
          <DialogHeader>Already exists</DialogHeader>
          <span class="text-multi-line text-lightGrey pt-1">
            You already have a campaign called ‘
            <span class="text-midGrey">{campaignName}</span>’ at v{latest}.
          </span>
          <span class="text-multi-line text-lightGrey pt-1">
            Overwrite it and make current campaign v{latest + 1}?
          </span>
          <OkOrCancel
            class="mt-1"
            okText="Save new version"
            okAriaLabel="Save a new version over the existing campaign"
            onOk={onConfirm}
            onCancel={onClose}
          />
        </Dialog>
      </div>
    </DialogPortal>
  );
};
