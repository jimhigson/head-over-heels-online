import { campaignFormatVersion } from "../../model/modelTypes";
import { Border } from "../../ui/Border";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { DialogHeader } from "../../ui/DialogHeader";
import { DialogPortal } from "../../ui/DialogPortal";

export type MigrateCampaignDialogProps = {
  /**
   * the format the campaign is in, or null if it was saved before formats were
   * recorded
   */
  formatVersion: null | number;
  onMigrate: () => void;
  /**
   * leave out where the editor can't go on without migrating
   */
  onCancel?: () => void;
};

/**
 * asks before migrating a campaign in an older format to the current one
 */
export const MigrateCampaignDialog = ({
  formatVersion,
  onMigrate,
  onCancel,
}: MigrateCampaignDialogProps) => {
  return (
    <DialogPortal>
      <Border class="scale-editor" scrim />
      <div class="contents no-keyboard-shortcuts">
        <Dialog
          small
          ariaLabel="Campaign is in an older format"
          // wide enough to read:
          class="scale-editor p-1 !h-min min-w-24"
        >
          <DialogHeader>Older format</DialogHeader>
          <span class="text-multi-line text-lightGrey pt-1">
            {formatVersion === null ?
              "This campaign was saved before formats were recorded."
            : `This campaign is in format ${formatVersion}.`}{" "}
            To open it, it must be migrated to format {campaignFormatVersion}.
          </span>
          <span class="text-multi-line text-lightGrey pt-1">
            The migration will be made permanent the next time you save.
          </span>
          <div class="flex gap-1 justify-end text-white mt-1">
            {onCancel !== undefined && (
              <Button
                class="px-1 py-half"
                onClick={onCancel}
                aria-label="Cancel"
              >
                Cancel
              </Button>
            )}
            <Button
              class="px-1 py-half bg-moss"
              onClick={onMigrate}
              aria-label="Migrate the campaign to the current format"
            >
              Migrate
            </Button>
          </div>
        </Dialog>
      </div>
    </DialogPortal>
  );
};
