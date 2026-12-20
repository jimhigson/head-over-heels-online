import {
  loadCampaignFromDb,
  type LoadCampaignFromDbArgs,
} from "../db/campaign";
import type { CampaignDbClient } from "../db/CampaignDbClient";
import { decodeCampaignDbRowDao } from "../db/decodeCampaignDbRowDao";
import {
  type Campaign,
  campaignFormatVersion,
  type DbCampaignLocator,
} from "../model/modelTypes";

/**
 * utility for downloading a campaign from a db, without going via the store,
 * for tests that need to act on a campaign. Throws if it isn't in the current
 * format
 */
export const loadCampaignFixtureFromDb = async (
  /** client for the rpc call */
  db: CampaignDbClient,
  options: LoadCampaignFromDbArgs,
): Promise<Campaign<string, DbCampaignLocator>> => {
  const campaign = await decodeCampaignDbRowDao(
    await loadCampaignFromDb(db, options),
  );
  if (campaign.formatVersion !== campaignFormatVersion) {
    throw new Error(
      `campaign ${JSON.stringify(campaign.locator)} is in format ${campaign.formatVersion}, but tests need format ${campaignFormatVersion}`,
    );
  }
  return campaign;
};
