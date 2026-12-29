import {
  loadCampaignFromDb,
  type LoadCampaignFromDbArgs,
} from "../db/campaign";
import type { CampaignDbClient } from "../db/CampaignDbClient";
import { decodeCampaignDbRowDao } from "../db/decodeCampaignDbRowDao";
import { migrateCampaignInPlace } from "../model/inPlaceMutators/migrateCampaignInPlace";
import type { Campaign } from "../model/modelTypes";

/**
 * utility for downloading a campaign from a db, without going via the store,
 * for tests that need to act on a campaign
 */
export const loadCampaignFixtureFromDb = async (
  /** client for the rpc call */
  db: CampaignDbClient,
  options: LoadCampaignFromDbArgs,
): Promise<Campaign<string>> => {
  const campaign = await decodeCampaignDbRowDao(
    await loadCampaignFromDb(db, options),
  );
  // TODO: remove migration here once format versions are added
  migrateCampaignInPlace(campaign);
  return campaign;
};
