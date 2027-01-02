import { Fragment } from "preact";

import type {
  CampaignDirectoryDao,
  CampaignInfoInDirectoryDao,
} from "../../db/getAllUsersLatestCampaigns";
import { BlockyMarkdown } from "../../game/components/BlockyMarkdown";
import {
  originalCampaignLocator,
  originalCampaignName,
  originalUserId,
} from "../../gameInfo";
import { latestCampaignVersion } from "../../model/modelTypes";
import { releaseDateIso8601 } from "../../originalGame";
import type { VersionlessDbCampaignLocator } from "../../store/slices/campaigns/campaignsApiSlice";
import { Button } from "../../ui/Button";
import { useAutoFocus } from "../../ui/useAutoFocus";
import { timeAgo } from "../../utils/timeAgo";
import type { EditorSavedCampaignLocator } from "../editorTypes";

const CampaignItem = ({
  campaignInfoDao,
  userId,
  onSelect,
  onShowHistory,
}: {
  campaignInfoDao: CampaignInfoInDirectoryDao;
  userId: string;
  onSelect: (locator: EditorSavedCampaignLocator) => void;
  /**
   * not given for the original campaign, which comes with the game so has no
   * saved versions
   */
  onShowHistory?: (locator: VersionlessDbCampaignLocator) => void;
}) => {
  const campaignNameLocator = { userId, campaignName: campaignInfoDao.name };

  return (
    <div class="mt-half flex flex-col">
      <Button
        class="px-1 py-half text-left ml-2 w-min mb-oneScaledPix"
        onClick={() =>
          onSelect({
            type: "db",
            ...campaignNameLocator,
            version: latestCampaignVersion,
          })
        }
      >
        <span class="text-white text-single-line">{campaignInfoDao.name}</span>
      </Button>
      <span class="text-lightGrey ml-2 text-single-line">
        {`v.${campaignInfoDao.version} updated ${timeAgo(campaignInfoDao.created_at)}`}
        {onShowHistory !== undefined && (
          <>
            {" "}
            <button
              aria-label={`Old versions of ${campaignInfoDao.name}`}
              class="text-pastelBlue hover:text-underline"
              onClick={() => onShowHistory(campaignNameLocator)}
            >
              old versions
            </button>
          </>
        )}
      </span>
    </div>
  );
};

const UserCampaigns = ({
  userEntry,
  onSelect,
  onShowHistory,
}: {
  userEntry: CampaignDirectoryDao[string];
  onSelect: (locator: EditorSavedCampaignLocator) => void;
  onShowHistory: (locator: VersionlessDbCampaignLocator) => void;
}) => {
  const campaignsList = Object.values(userEntry.campaigns);

  return (
    <div class="flex flex-col gap-half">
      <span
        class={
          userEntry.user.isCurrentUser ?
            "text-pastelBlue text-double-height mb-half"
          : "text-metallicBlue text-single-line"
        }
      >
        {userEntry.user.isCurrentUser ?
          "Your Campaigns"
        : userEntry.user.username}
      </span>
      {campaignsList.map((campaignInfoDao) => (
        <CampaignItem
          key={campaignInfoDao.name}
          campaignInfoDao={campaignInfoDao}
          userId={userEntry.user.id}
          onSelect={onSelect}
          onShowHistory={onShowHistory}
        />
      ))}
    </div>
  );
};

export const CampaignListForEditor = ({
  campaignDirectoryDao,
  onSelect,
  onShowHistory,
}: {
  campaignDirectoryDao: CampaignDirectoryDao;
  onSelect: (locator: EditorSavedCampaignLocator) => void;
  /**
   * called when the history of one of the campaigns is asked for
   */
  onShowHistory: (locator: VersionlessDbCampaignLocator) => void;
}) => {
  const userEntries = Object.values(campaignDirectoryDao);
  let hasShownCommunityHeading = false;

  return (
    <div
      // focused so that the keyboard can scroll it, and the dialog hears Escape
      ref={useAutoFocus<HTMLDivElement>(true)}
      tabIndex={-1}
      class="flex flex-col gap-1 overflow-y-auto flex-grow scrollbar scrollbar-w-1 scrollbar-thumb-metallicBlue focus-visible:outline-none allow-select"
    >
      {userEntries.map((userEntry) => {
        const shouldShowCommunityHeading =
          !userEntry.user.isCurrentUser && !hasShownCommunityHeading;
        if (shouldShowCommunityHeading) {
          hasShownCommunityHeading = true;
        }

        return (
          <Fragment key={userEntry.user.id}>
            {shouldShowCommunityHeading && (
              <>
                <span class="text-midRed mt-2 text-double-height">
                  Community Campaigns
                </span>
                <div>
                  <BlockyMarkdown
                    class="text-lightGrey"
                    markdown={`You can open any campaign that others have made, but only save under your own login`}
                  ></BlockyMarkdown>
                </div>
              </>
            )}
            <UserCampaigns
              userEntry={userEntry}
              onSelect={onSelect}
              onShowHistory={onShowHistory}
            />
          </Fragment>
        );
      })}
      <span class="text-midRed mt-2 text-double-height">
        Original Remastered
      </span>
      <div>
        <BlockyMarkdown
          class="text-lightGrey"
          markdown={`Open the original game in the editor`}
        ></BlockyMarkdown>
      </div>
      <CampaignItem
        campaignInfoDao={{
          created_at: releaseDateIso8601,
          name: originalCampaignName,
          version: 1,
        }}
        userId={originalUserId}
        onSelect={() => onSelect(originalCampaignLocator)}
      />
    </div>
  );
};
