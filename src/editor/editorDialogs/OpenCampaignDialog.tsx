import { useEffect, useRef, useState } from "preact/hooks";

import type { CampaignDirectoryDao } from "../../db/getAllUsersLatestCampaigns";
import {
  useCampaignsDirectoryRequest,
  type VersionlessDbCampaignLocator,
} from "../../store/slices/campaigns/campaignsApiSlice";
import { Border } from "../../ui/Border";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { DialogPortal } from "../../ui/DialogPortal";
import { NonIdealState } from "../../ui/NonIdealState";
import { SpinnerHead } from "../../ui/Spinner";
import { useKeyboardShortcut } from "../../ui/useKeyboardShortcut";
import { emptyObject } from "../../utils/empty";
import type { EditorSavedCampaignLocator } from "../editorTypes";
import { CampaignListForEditor } from "./CampaignListForEditor";
import { CampaignVersionsTable } from "./CampaignVersionsTable";

export const OpenCampaignDialog = ({
  /**
   * Callback to close the dialog
   */
  onClose,
  /**
   * Callback when open is clicked, receives the campaign locator
   */
  onDone,
}: {
  onClose: () => void;
  onDone: (param: { campaignLocator: EditorSavedCampaignLocator }) => void;
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  // while set, that campaign's history is shown in place of the list
  const [historyLocator, setHistoryLocator] = useState<
    undefined | VersionlessDbCampaignLocator
  >();

  const { data, error, isLoading, requestAgain } = useCampaignsDirectoryRequest(
    {
      publishedOnly: false,
    },
  );

  // Force a new request on mount to get latest campaigns
  useEffect(() => {
    requestAgain();
  }, [requestAgain]);

  // Keyboard shortcuts for the dialog
  useKeyboardShortcut(["Escape"], false, onClose, dialogRef.current);

  const handleSelect = (campaignLocator: EditorSavedCampaignLocator) => {
    onDone({ campaignLocator });
  };

  return (
    <DialogPortal>
      <Border class="scale-editor" scrim />
      {/* stop window-level shortcuts catching our keypresses that match their shortcuts */}
      <div class="contents no-keyboard-shortcuts">
        <Dialog
          ref={dialogRef}
          tall
          wide
          ariaLabel="Open campaign"
          class="scale-editor p-1"
        >
          <div class="text-white bg-midRed text-center py-half">
            <span class="text-double-height">
              {historyLocator === undefined ?
                "Open Campaign"
              : `History of ${historyLocator.campaignName}`}
            </span>
          </div>

          {historyLocator !== undefined ?
            <>
              <Button
                onClick={() => setHistoryLocator(undefined)}
                class="px-1 py-half self-start"
              >
                <span class="text-white text-single-line">&lt; Back</span>
              </Button>
              <CampaignVersionsTable
                campaignNameLocator={historyLocator}
                onSelect={handleSelect}
              />
            </>
          : isLoading ?
            // while loading, only the spinner shows - no clickable options yet
            <SpinnerHead loadingBorder />
          : <>
              {error !== undefined ?
                <NonIdealState
                  text="Could not reach the database"
                  class="h-6 mt-1"
                />
              : null}
              {/* the original campaign is bundled with the game, so the list -
              which always includes it - can be shown even when the community
              directory can't be reached, in which case only the original is
              offered */}
              <CampaignListForEditor
                campaignDirectoryDao={
                  data ?? (emptyObject as CampaignDirectoryDao)
                }
                onSelect={handleSelect}
                onShowHistory={setHistoryLocator}
              />
            </>
          }

          <div class="flex gap-1 justify-end text-white">
            <Button
              onClick={onClose}
              aria-label="Create new campaign"
              class="px-1 py-half bg-moss"
            >
              <span class="text-single-line">Create New</span>
            </Button>
            <Button
              onClick={onClose}
              class="px-1 py-half"
              shortcutKeys={["Escape"]}
            >
              <span class="text-single-line">Cancel</span>
            </Button>
          </div>
        </Dialog>
      </div>
    </DialogPortal>
  );
};
