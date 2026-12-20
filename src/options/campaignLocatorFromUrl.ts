import {
  type CampaignLocator,
  latestCampaignVersion,
} from "../model/modelTypes";
import { typedURLSearchParams } from "./queryParams";

/**
 * Build a complete CampaignLocator from URL params, or `undefined` if the URL
 * doesn't name a campaign. A db campaign's is always for its latest version, as
 * the URL doesn't carry one.
 */
export const campaignLocatorFromUrl = (): CampaignLocator | undefined => {
  const params = typedURLSearchParams();
  const type = params.get("campaignType");
  const userId = params.get("campaignAuthorUserId");
  const campaignName = params.get("campaignName");
  if (type === null || userId === null || campaignName === null) {
    return undefined;
  }
  return (
    type === "data" ?
      // if the format or rooms are missing, the campaign fails to load, like any that can't be read:
      {
        type,
        userId,
        campaignName,
        formatVersion: Number(params.get("formatVersion")),
        roomsData: params.get("roomsData") ?? "",
      }
    : type === "bundled" ? { type, userId, campaignName }
    : { type, userId, campaignName, version: latestCampaignVersion }
  );
};
