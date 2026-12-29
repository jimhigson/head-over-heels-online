import { useState } from "preact/hooks";

import { latestCampaignVersion } from "../../model/modelTypes";
import { useAppDispatch } from "../../store/hooks";
import { useEditorAppSelector } from "../../store/store";
import { selectIsChosenVersion } from "../slice/editorSaveSlice";
import { loadCampaignIntoEditor } from "../slice/saveAndLoadCampaignThunks";
import { CampaignOwnerName } from "./CampaignOwnerName";
import { StaleVersionDialog } from "./saving/StaleVersionDialog";
import { useCampaignIsStale } from "./saving/useCampaignIsStale";
import { useLoggedInUser } from "./useLoggedInUser";

export const CurrentCampaignInfo = () => {
  const locator = useEditorAppSelector(
    (state) => state.levelEditor.campaignInProgress.locator,
  );
  const {
    isStale: versionIsStale,
    ours: ourVersion,
    latest: latestVersion,
  } = useCampaignIsStale();

  // is the loaded campaign owned by the logged-in user? the username for *other*
  // owners is fetched lazily, only in that branch, by CampaignOwnerName
  const currentUser = useLoggedInUser();
  const isOwnedByCurrentUser =
    locator.type !== "unsaved" && currentUser?.id === locator.userId;

  const isChosenVersion = useEditorAppSelector(
    (state) => locator.type === "db" && selectIsChosenVersion(state, locator),
  );

  const dispatch = useAppDispatch();
  // remember the version we dismissed for, so a further db change re-prompts
  const [dismissedForVersion, setDismissedForVersion] = useState<
    number | undefined
  >(undefined);

  return (
    <span class="select-text">
      {isOwnedByCurrentUser ? "Your campaign:" : "Campaign:"}{" "}
      {locator.type !== "unsaved" ?
        <>
          <span class="text-highlightBeige">{`‘${locator.campaignName}’`}</span>{" "}
          {locator.type === "db" && (
            <span class="text-lightGrey">v{ourVersion}</span>
          )}{" "}
          {isOwnedByCurrentUser ? null : (
            <CampaignOwnerName userId={locator.userId} />
          )}{" "}
          {versionIsStale ?
            <span class="text-midRed animate-flash">
              v{latestVersion}&nbsp;latest
            </span>
          : null}
        </>
      : <span class="text-midRed">{`(untitled)`}</span>}
      {versionIsStale &&
        !isChosenVersion &&
        latestVersion !== undefined &&
        dismissedForVersion !== latestVersion &&
        locator.type === "db" && (
          <StaleVersionDialog
            ours={ourVersion}
            latest={latestVersion}
            onLoadLatest={() =>
              dispatch(
                loadCampaignIntoEditor({
                  ...locator,
                  version: latestCampaignVersion,
                }),
              )
            }
            onDismiss={() => setDismissedForVersion(latestVersion)}
          />
        )}
    </span>
  );
};
