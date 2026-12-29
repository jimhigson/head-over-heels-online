import type { CampaignRooms, DataCampaignLocator } from "../model/modelTypes";
import { compressObject } from "../utils/compressObject";
import { importColumnarEncode } from "./encoder.import";

/**
 * make a data locator, so the campaign can be loaded from locator alone, eg
 * inline in a url param maybe
 */
export const makeDataCampaignLocator = async <RoomId extends string>(
  rooms: CampaignRooms<RoomId>,
  /**
   * which campaign the rooms are from
   */
  {
    userId,
    campaignName,
  }: {
    /**
     * @see CampaignLocator.userId
     */
    userId: string;
    /**
     * @see CampaignLocator.campaignName
     */
    campaignName: string;
  },
): Promise<DataCampaignLocator> => {
  const columnarEncode = await importColumnarEncode();
  return {
    type: "data",
    userId,
    campaignName,
    version: -1,
    roomsData: await compressObject(columnarEncode(rooms)),
  };
};
