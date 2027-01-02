import { weakMapMemoize } from "@reduxjs/toolkit";

import { decodeCampaignDbRowDao } from "../../../db/decodeCampaignDbRowDao";
import { migrateCampaignInPlace } from "../../../model/inPlaceMutators/migrateCampaignInPlace";
import type { Campaign } from "../../../model/modelTypes";
import type { CampaignInStore } from "./CampaignInStore";

/**
 * the campaign in the current json format, ready to use. Read once per campaign
 * in the store, so the same one always gives the same promise
 */
export const stableCampaignPromise = weakMapMemoize(
  async (campaignInStore: CampaignInStore): Promise<Campaign<string>> => {
    switch (campaignInStore.type) {
      case "campaign":
        return campaignInStore.campaign;
      case "campaignDbRowDao": {
        const campaign = await decodeCampaignDbRowDao(
          campaignInStore.campaignDbRowDao,
        );
        // could have been authored under an older format:
        migrateCampaignInPlace(campaign);
        return campaign;
      }
      default:
        return campaignInStore satisfies never;
    }
  },
);
