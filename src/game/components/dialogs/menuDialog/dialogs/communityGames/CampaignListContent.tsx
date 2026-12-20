import { Fragment } from "preact";

import type { CampaignDirectoryDao } from "../../../../../../db/getAllUsersLatestCampaigns";
import {
  type CampaignLocator,
  latestCampaignVersion,
} from "../../../../../../model/modelTypes";
import { gameStarted } from "../../../../../../store/slices/gameInPlay/gameInPlaySlice";
import { useDispatchActionCallback } from "../../../../../../store/useDispatchActionCallback";
import { timeAgo } from "../../../../../../utils/timeAgo";
import { selectGameHintMarkdownClassName } from "../../../dialogClasses";
import { MenuItem } from "../../MenuItem";
import { MenuItems } from "../../MenuItems";

const CampaignMenuItem = ({
  userId,
  campaignName,
  createdAt,
}: {
  userId: string;
  campaignName: string;
  createdAt: string;
}) => {
  return (
    <MenuItem
      doubleHeight
      id={`campaign-${userId}-${campaignName}`}
      label={`‘${campaignName}’`}
      doubleHeightWhenFocussed
      onSelect={useDispatchActionCallback(gameStarted, {
        campaignLocator: {
          type: "db",
          userId,
          campaignName,
          version: latestCampaignVersion,
        } satisfies CampaignLocator,
      })}
      hint={
        <span
          class={`${selectGameHintMarkdownClassName} text-single-line`}
        >{`Updated ${timeAgo(createdAt)}`}</span>
      }
    />
  );
};

export const CampaignListContent = ({
  campaignDirectoryDao,
}: {
  campaignDirectoryDao: CampaignDirectoryDao;
}) => {
  return (
    <>
      <div class="zx:text-zxCyan toppy:text-toppyCool1 resHandheld:mt-half flex flex-col gap-2">
        {Object.values(campaignDirectoryDao).flatMap((userEntry) => (
          <div key={userEntry.user.id} class="flex flex-col gap-half">
            <span class="text-metallicBlue zx:text-zxYellow toppy:text-toppyWarm3 pl-4 text-double-height">
              By {userEntry.user.username}:
            </span>
            {Object.values(userEntry.campaigns).map((campaignInfoDao) => (
              <Fragment key={campaignInfoDao.name}>
                <MenuItems>
                  <CampaignMenuItem
                    userId={userEntry.user.id}
                    campaignName={campaignInfoDao.name}
                    createdAt={campaignInfoDao.created_at}
                  />
                </MenuItems>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </>
  );
};
