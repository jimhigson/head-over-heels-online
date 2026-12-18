import {
  getLatestCampaignVersion,
  saveCampaignToDb,
  type SaveResult,
} from "../../../db/campaign";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import type { EditorCampaign } from "../../../editor/editorTypes";
import type { CampaignLocator } from "../../../model/modelTypes";

/**
 * fresh (uncached) lookup of the latest version the db holds for a
 * (user, campaign) - 0 if it has never been saved, undefined if it couldn't
 * be looked up
 */
export const getLatestCampaignVersionViaApi = async (
  locator: Pick<CampaignLocator, "campaignName" | "userId">,
): Promise<number | undefined> => {
  try {
    return await getLatestCampaignVersion(
      await importCampaignDbClient(),
      locator,
    );
  } catch (e) {
    console.error(
      new Error(
        `getting the latest version of ${JSON.stringify(locator)} failed`,
        { cause: e },
      ),
    );
    return undefined;
  }
};

/**
 * save a campaign to the db - undefined if the save couldn't be made
 */
export const saveCampaignViaApi = async (
  campaign: EditorCampaign,
  { baseVersion, force }: { baseVersion: null | number; force: boolean },
): Promise<SaveResult | undefined> => {
  try {
    return await saveCampaignToDb(await importCampaignDbClient(), campaign, {
      baseVersion,
      force,
    });
  } catch (e) {
    console.error(new Error("saving the campaign failed", { cause: e }));
    return undefined;
  }
};
