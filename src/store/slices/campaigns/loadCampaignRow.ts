import type { Tables } from "../../../_generated/db";
import {
  type CampaignGetLocator,
  type CampaignRow,
  loadCampaignRowFromDb,
} from "../../../db/campaign";
import type { CampaignDbClient } from "../../../db/CampaignDbClient";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import { withLoggingOfTiming } from "../../../db/withLoggingOfTiming";
import type { CampaignLocator } from "../../../model/modelTypes";
import { campaignOfRow } from "./campaignOfRow";

const loadCampaignRowWithTiming =
  import.meta.env.MODE === "visual-regression" ?
    withLoggingOfTiming(
      (_db: CampaignDbClient, options: CampaignGetLocator) =>
        `campaign ${options.userId ?? "$$noUserId"}/${options.campaignName}`,
      loadCampaignRowFromDb,
    )
  : loadCampaignRowFromDb;

const campaignRowToKeep = ({
  created_by,
  data,
  format_version,
  name,
  published,
  version,
}: Tables<"campaigns">): CampaignRow => ({
  created_by,
  data,
  format_version,
  name,
  published,
  version,
});

/**
 * a campaign's row from the db. Throws if it can't be decoded
 */
export const loadCampaignRow = async (
  campaignLocator: CampaignLocator,
): Promise<CampaignRow> => {
  const campaignRow = campaignRowToKeep(
    await loadCampaignRowWithTiming(
      await importCampaignDbClient(),
      campaignLocator,
    ),
  );
  // decoded before keeping, so a row that can't be decoded is never kept:
  await campaignOfRow(campaignRow);
  return campaignRow;
};
