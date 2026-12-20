import { campaignFormatVersion } from "../model/modelTypes";
import type { CampaignDbClient } from "./CampaignDbClient";
import { loadsAnyCampaignFormat } from "./loadsAnyCampaignFormat";

export type CampaignInfoInDirectoryDao = {
  name: string;
  version: number;
  created_at: string;
};

export type CampaignDirectoryDao = {
  [userId: string]: {
    user: {
      id: string;
      username: string;
      isCurrentUser: boolean;
    };
    campaigns: {
      [campaignName: string]: CampaignInfoInDirectoryDao;
    };
  };
};

export const getAllUsersLatestCampaigns = async (
  /** client for the rpc call */
  db: CampaignDbClient,
  {
    publishedOnly,
    background = false,
  }: {
    publishedOnly: boolean;
    background?: boolean;
  },
): Promise<CampaignDirectoryDao> => {
  const res = await db.rpc(
    "get_all_users_latest_campaigns",
    {
      p_published_only: publishedOnly,
      p_format_version: campaignFormatVersion,
      p_any_format: loadsAnyCampaignFormat,
    },
    { background },
  );

  if (res.error) {
    throw new Error("could not get user campaigns", { cause: res.error });
  }

  return res.data as CampaignDirectoryDao;
};
