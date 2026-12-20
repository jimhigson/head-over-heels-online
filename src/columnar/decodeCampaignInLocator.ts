import type { Campaign, DataCampaignLocator } from "../model/modelTypes";
import { decompressObject } from "../utils/compressObject";
import { columnarDecode, type ColumnarEncoded } from "./decoder";

/**
 * the campaign whose rooms are in its own locator
 */
export const decodeCampaignInLocator = async (
  locator: DataCampaignLocator,
): Promise<Campaign<string>> => ({
  formatVersion: locator.formatVersion,
  rooms: columnarDecode(
    await decompressObject<ColumnarEncoded>(locator.roomsData),
  ),
  locator,
});
