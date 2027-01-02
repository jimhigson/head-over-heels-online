import { useEffect } from "preact/hooks";
import type { EmptyObject } from "type-fest";

import { useCampaignsDirectoryRequest } from "../../../../../../store/slices/campaigns/campaignsApiSlice";
import { Dialog } from "../../../../../../ui/Dialog";
import { DialogPortal } from "../../../../../../ui/DialogPortal";
import { NonIdealState } from "../../../../../../ui/NonIdealState";
import { SpinnerHead } from "../../../../../../ui/Spinner";
import { DialogTitleBar } from "../DialogTitleBar";
import { mainMenuDialogColourClasses } from "../mainMenu/mainMenuDialogColourClasses";
import { CampaignListContent } from "./CampaignListContent";

const CommunityGamesDialog = (_emptyProps: EmptyObject) => {
  const { data, error, isLoading, requestAgain } = useCampaignsDirectoryRequest(
    {
      publishedOnly: true,
    },
  );

  useEffect(() => {
    // Force a new request on mount to get latest campaigns
    requestAgain();
  }, [requestAgain]);

  return (
    <DialogPortal>
      <Dialog
        fullScreen
        class={`${mainMenuDialogColourClasses} text-highlightBeige zx:text-zxCyan toppy:text-toppyWarm3 selectedMenuItem:text-white toppy:selectedMenuItem:text-toppyWarm1 gap-y-2 resHandheld:gap-y-1`}
        dialogId="communityGames"
      >
        <DialogTitleBar
          dialogId="communityGames"
          path={["Play", "Community"]}
          class="mobile:px-4"
        />
        <div
          class={
            "flex flex-col gap-1 p-1 " +
            //"min-h-full " +
            "overflow-y-scroll scrollbar scrollbar-w-1 " +
            "scrollbar-thumb-lightGrey scrollbar-track-metallicBlueHalfbrite " +
            "zx:scrollbar-thumb-zxBlue zx:scrollbar-track-zxWhite " +
            "toppy:scrollbar-thumb-toppyGrey1 toppy:scrollbar-track-toppyCool4 " +
            // bring away from any 'notch' on mobile devices:
            "mobile:px-3 " +
            "[--leader-col-width:theme(width.3)] "
          }
        >
          {error !== undefined ?
            <NonIdealState text="Failed to load campaigns" />
          : null}
          {isLoading ?
            <SpinnerHead loadingBorder />
          : null}
          {data !== undefined ?
            <CampaignListContent campaignDirectoryDao={data} />
          : null}
        </div>
      </Dialog>
    </DialogPortal>
  );
};

/** default export for preact/compat lazy() */
export default CommunityGamesDialog;
