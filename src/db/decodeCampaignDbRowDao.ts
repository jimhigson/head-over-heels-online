import {
  columnarDecode,
  type ColumnarEncoded,
  isColumnarEncoded,
} from "../columnar/decoder";
import type {
  Campaign,
  CampaignRooms,
  DbCampaignLocator,
} from "../model/modelTypes";
import { decompressObject } from "../utils/compressObject";
import type { CampaignDbRowDao } from "./campaign";

/**
 * the campaign in a db row, in whichever format it was authored. The row's
 * columns are the source of truth for everything except the rooms: old blobs can
 * have a stale locator or meta in them
 */
export const decodeCampaignDbRowDao = async ({
  created_by: userId,
  data,
  format_version: formatVersion,
  name: campaignName,
  published,
  version,
}: CampaignDbRowDao): Promise<Campaign<string, DbCampaignLocator>> => {
  const stored = await decompressObject<
    { rooms: CampaignRooms<string> } | ColumnarEncoded
  >(data);
  return {
    formatVersion,
    // rows saved before columnar encoding hold the rooms as they are:
    rooms: isColumnarEncoded(stored) ? columnarDecode(stored) : stored.rooms,
    locator: { type: "db", userId, campaignName, version },
    meta: { published },
  };
};
