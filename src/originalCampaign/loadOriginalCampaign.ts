import { columnarDecode } from "../columnar/decoder.ts";
import { originalCampaignLocator } from "../gameInfo.ts";
import { type Campaign, campaignFormatVersion } from "../model/modelTypes.ts";
import { importOnce } from "../utils/importOnce.ts";
import type { OriginalCampaignRoomId } from "./OriginalCampaignRoomId.ts";

export const loadOriginalCampaign = importOnce(
  async (): Promise<Campaign<OriginalCampaignRoomId>> => {
    if (import.meta.env.DEV) {
      // let dev read the uncompressed campaign room files, this makes debugging easier and
      // edits to those rooms quicker to test in-game
      return (await import("./campaign.ts")).campaign;
    }
    // only the blob is lazy; the decoder is already in the graph (db loads use
    // it too), so importing it dynamically would not split it into its own chunk
    const { default: url } = await import("./campaign.columnar.json?url");
    return {
      formatVersion: campaignFormatVersion,
      locator: originalCampaignLocator,
      rooms: columnarDecode<OriginalCampaignRoomId>(
        await (await fetch(url)).json(),
      ),
    };
  },
);
