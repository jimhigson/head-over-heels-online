import {
  campaignFromRow,
  type CampaignGetLocator,
  loadCampaignRowFromDb,
} from "../../../db/campaign";
import type { CampaignDbClient } from "../../../db/CampaignDbClient";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import { decompressCampaignObject } from "../../../db/compressCampaignObject";
import { withLoggingOfTiming } from "../../../db/withLoggingOfTiming";
import { migrateCampaignInPlace } from "../../../model/inPlaceMutators/migrateCampaignInPlace";
import type { Campaign } from "../../../model/modelTypes";
import { loadOriginalCampaign } from "../../../originalCampaign/loadOriginalCampaign";
import type { AppThunk } from "../../store";
import { campaignKey, campaignLoaded, campaignRowLoaded } from "./apiSlice";
import { fetchedOrStored } from "./fetchedOrStored";

const loadCampaignRow =
  import.meta.env.MODE === "visual-regression" ?
    withLoggingOfTiming(
      (_db: CampaignDbClient, options: CampaignGetLocator) =>
        `campaign ${options.userId ?? "$$noUserId"}/${options.campaignName}`,
      loadCampaignRowFromDb,
    )
  : loadCampaignRowFromDb;

/**
 * load a campaign from wherever its locator says it lives, into the store
 */
export const loadCampaignThunk =
  (campaignLocator: CampaignGetLocator): AppThunk<Promise<Campaign<string>>> =>
  async (dispatch, getState) => {
    if (
      campaignLocator.userId === "@@original" &&
      campaignLocator.campaignName === "original"
    ) {
      // original campaign is deployed with the game - loaded via import
      // (plain ts in dev, columnar blob + decoder in prod)
      const campaign = await loadOriginalCampaign();
      dispatch(campaignLoaded({ campaignLocator, campaign }));
      return campaign;
    }

    // data url type locator - mostly for the level editor so it
    // can load rooms to playtest without saving to the db first
    if (campaignLocator.campaignName.startsWith("data:")) {
      const campaign = await decompressCampaignObject<Campaign<string>>(
        campaignLocator.campaignName.substring("data:".length),
      );
      // the encoded campaign could have been authored under an older
      // format (eg walls without tiles):
      migrateCampaignInPlace(campaign);
      dispatch(campaignLoaded({ campaignLocator, campaign }));
      return campaign;
    }

    // load via the database, or the row kept from an earlier load if offline:
    const campaignRow = await fetchedOrStored(
      async () =>
        loadCampaignRow(await importCampaignDbClient(), campaignLocator),
      getState().api.campaignRows[campaignKey(campaignLocator)],
    );
    // decoded each time, so a row kept by an older version is migrated:
    const campaign = await campaignFromRow(campaignRow);
    dispatch(campaignRowLoaded({ campaignLocator, campaignRow, campaign }));
    return campaign;
  };
