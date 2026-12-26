import { weakMapMemoize } from "@reduxjs/toolkit";

import { decompressCampaignObject } from "../../../db/compressCampaignObject";
import { campaignSource } from "../../../model/campaignSource";
import { migrateCampaignInPlace } from "../../../model/inPlaceMutators/migrateCampaignInPlace";
import type { Campaign, CampaignLocator } from "../../../model/modelTypes";
import { campaignOfRow } from "./campaignOfRow";
import { campaignsApi, type StateWithCampaigns } from "./campaignsApiSlice";

const { selectApiData } = campaignsApi;

/**
 * the campaign a data url locator carries in its name, decoded once per name
 */
export const campaignOfDataUrl = weakMapMemoize(
  async (dataUrlCampaignName: string): Promise<Campaign<string>> => {
    const campaign = await decompressCampaignObject<Campaign<string>>(
      dataUrlCampaignName.substring("data:".length),
    );
    // the encoded campaign could have been authored under an older
    // format (eg walls without tiles):
    migrateCampaignInPlace(campaign);
    return campaign;
  },
);

/**
 * one promise per campaign, for a campaign that needs no decoding
 */
const resolvedCampaign = weakMapMemoize(
  (campaign: Campaign<string>): Promise<Campaign<string>> =>
    Promise.resolve(campaign),
);

const selectMaybeCampaignPromiseFromAnySource = (
  state: StateWithCampaigns,
  campaignLocator: CampaignLocator,
): Promise<Campaign<string>> | undefined => {
  const source = campaignSource(campaignLocator);
  switch (source) {
    case "original": {
      const maybeOriginalCampaign = selectApiData(state, {
        endpoint: "originalCampaign",
        args: undefined,
      });
      return maybeOriginalCampaign === undefined ? undefined : (
          resolvedCampaign(maybeOriginalCampaign)
        );
    }
    case "dataUrl":
      return campaignOfDataUrl(campaignLocator.campaignName);
    case "db": {
      const maybeCampaignRow = selectApiData(state, {
        endpoint: "campaign",
        args: campaignLocator,
      });
      return maybeCampaignRow === undefined ? undefined : (
          campaignOfRow(maybeCampaignRow)
        );
    }
    default:
      return source satisfies never;
  }
};

/**
 * the campaign, if it has been loaded - as a promise, since decoding it is
 * async. The same campaign always gives the same promise. Rejects if the
 * campaign can't be decoded
 */
export const selectMaybeCampaignPromise = <RoomId extends string>(
  state: StateWithCampaigns,
  campaignLocator: CampaignLocator,
) =>
  selectMaybeCampaignPromiseFromAnySource(state, campaignLocator) as
    Promise<Campaign<RoomId>> | undefined;
