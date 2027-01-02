import { useEffect, useState } from "preact/hooks";

import { BlockyMarkdown } from "../../game/components/BlockyMarkdown";
import { campaignFormatVersion } from "../../model/modelTypes";
import {
  useCampaignsVersionsRequest,
  type VersionlessDbCampaignLocator,
} from "../../store/slices/campaigns/campaignsApiSlice";
import { NonIdealState } from "../../ui/NonIdealState";
import { SpinnerHead } from "../../ui/Spinner";
import { useAutoFocus } from "../../ui/useAutoFocus";
import { timeAgo } from "../../utils/timeAgo";
import type { EditorSavedCampaignLocator } from "../editorTypes";
import { campaignVersionsSummary } from "./campaignVersionsSummary";

// undefined is the user's own locale:
const savedAtFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const cellClass = "px-half py-oneScaledPix text-single-line";

export type SavedAtProps = {
  /**
   * as an ISO string
   */
  savedAt: string;
};

/**
 * how long ago a version was saved. Clicking it switches to the date, and back
 */
const SavedAt = ({ savedAt }: SavedAtProps) => {
  const [showDate, setShowDate] = useState(false);

  return (
    <button class="hover:text-underline" onClick={() => setShowDate(!showDate)}>
      <time dateTime={savedAt}>
        {showDate ?
          // using date, not Temporal here - will update when Safari 27.3 is 6 months old (~June '27)
          savedAtFormat.format(new Date(savedAt))
        : timeAgo(savedAt)}
      </time>
    </button>
  );
};

export type CampaignVersionsTableProps = {
  campaignNameLocator: VersionlessDbCampaignLocator;
  onSelect: (locator: EditorSavedCampaignLocator) => void;
};

/**
 * the history of a campaign: every version that has been saved, newest first,
 * any of which can be selected
 */
export const CampaignVersionsTable = ({
  campaignNameLocator,
  onSelect,
}: CampaignVersionsTableProps) => {
  const {
    data: versions,
    error,
    isLoading,
    requestAgain,
  } = useCampaignsVersionsRequest(campaignNameLocator);

  // it may have been saved since its versions were last asked for:
  useEffect(() => {
    requestAgain();
  }, [requestAgain]);

  return (
    <>
      {versions !== undefined && versions.length > 0 && (
        <div>
          <BlockyMarkdown
            class="text-lightGrey"
            markdown={campaignVersionsSummary(versions)}
          />
        </div>
      )}
      <div
        // focused so that the keyboard can scroll it, and the dialog hears Escape
        ref={useAutoFocus<HTMLDivElement>(true)}
        tabIndex={-1}
        class="flex-grow overflow-y-auto pr-1 scrollbar scrollbar-w-1 scrollbar-thumb-metallicBlue focus-visible:outline-none allow-select"
      >
        {isLoading && <SpinnerHead loadingBorder />}
        {error !== undefined && (
          <NonIdealState text="Could not reach the database" class="h-6 mt-1" />
        )}
        {versions !== undefined && (
          <table
            aria-label={`Versions of ${campaignNameLocator.campaignName}`}
            class="w-full table-fixed border-collapse text-left whitespace-nowrap"
          >
            <thead class="sticky top-0 bg-white text-metallicBlue">
              <tr>
                <th scope="col" class={`${cellClass} w-7`}>
                  Version
                </th>
                <th scope="col" class={`${cellClass} w-17`}>
                  Saved
                </th>
                <th scope="col" class={`${cellClass} w-9`}>
                  Published
                </th>
                <th scope="col" class={`${cellClass} w-7`}>
                  Format
                </th>
              </tr>
            </thead>
            <tbody>
              {versions.map(
                ({ version, created_at, published, format_version }) => (
                  <tr
                    key={version}
                    // the latest version is always first, so is also an odd row:
                    class="text-midGrey odd:bg-lightGrey odd:text-shadow first:!bg-highlightBeige"
                  >
                    <td class={cellClass}>
                      <button
                        class="text-metallicBlue hover:text-underline"
                        aria-label={`Open version ${version}`}
                        onClick={() =>
                          onSelect({
                            type: "db",
                            ...campaignNameLocator,
                            version,
                          })
                        }
                      >
                        {version}
                      </button>
                    </td>
                    <td class={cellClass}>
                      <SavedAt savedAt={created_at} />
                    </td>
                    <td class={cellClass}>
                      <span
                        class={`px-half text-white ${published ? "bg-moss" : "bg-midRed"}`}
                      >
                        {published ? "yes" : "no"}
                      </span>
                    </td>
                    <td
                      // green if it is the format this editor saves in:
                      class={`${cellClass} ${format_version === campaignFormatVersion ? "text-moss" : ""}`}
                    >
                      {/* the oldest were saved before formats had numbers: */}
                      {format_version ?? "none"}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};
