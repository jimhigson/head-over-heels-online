import type { Campaign } from "../model/modelTypes";
import type { CampaignDbRowDao } from "./campaign";
import { decompressCampaignObject } from "./compressCampaignObject";

/**
 * the campaign in a db row, in whichever format it was authored. The row's
 * columns are the source of truth for everything except the rooms: old blobs can
 * have a stale locator or meta in them
 */
export const decodeCampaignDbRowDao = async ({
  created_by: userId,
  data,
  name: campaignName,
  published,
  version,
}: CampaignDbRowDao): Promise<Campaign<string>> => {
  const { rooms } =
    await decompressCampaignObject<Pick<Campaign<string>, "rooms">>(data);
  return {
    rooms,
    locator: { userId, campaignName, version },
    meta: { published },
  };
};
