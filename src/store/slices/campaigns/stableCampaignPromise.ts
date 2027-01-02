import { weakMapMemoize } from "@reduxjs/toolkit";

import { decodeCampaignDbRowDao } from "../../../db/decodeCampaignDbRowDao";
import type { Campaign } from "../../../model/modelTypes";
import type { CampaignInStore } from "./CampaignInStore";

/**
 * the campaign, in the format it was saved in. Read once per campaign in the
 * store, so the same one always gives the same promise
 */
export const stableCampaignPromise = weakMapMemoize(
  async (campaignInStore: CampaignInStore): Promise<Campaign<string>> => {
    switch (campaignInStore.type) {
      case "campaign":
        return campaignInStore.campaign;
      case "campaignDbRowDao":
        return decodeCampaignDbRowDao(campaignInStore.campaignDbRowDao);
      default:
        return campaignInStore satisfies never;
    }
  },
);
