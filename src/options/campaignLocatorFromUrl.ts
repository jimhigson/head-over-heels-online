import type { CampaignLocator } from "../model/modelTypes";
import { typedURLSearchParams } from "./queryParams";

/**
 * Build a complete CampaignLocator from URL params, or `undefined` if the URL
 * doesn't name a campaign. URL-named campaigns always resolve to "latest"
 * (`version: -1`) — the URL doesn't carry a version.
 */
export const campaignLocatorFromUrl = (): CampaignLocator | undefined => {
  const params = typedURLSearchParams();
  const type = params.get("campaignType");
  const userId = params.get("campaignAuthorUserId");
  const campaignName = params.get("campaignName");
  if (type === null || userId === null || campaignName === null) {
    return undefined;
  }
  return type === "data" ?
      // if the rooms are missing, the campaign fails to load, like any that can't be decoded:
      {
        type,
        userId,
        campaignName,
        version: -1,
        roomsData: params.get("roomsData") ?? "",
      }
    : { type, userId, campaignName, version: -1 };
};
