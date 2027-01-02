import type { CampaignLocator } from "../model/modelTypes";
import type { TypedURLSearchParams } from "./queryParams";

/**
 * set values from a campaign locator in-place into a search params object
 */
export const setCampaignSearchParams = (
  searchParams: TypedURLSearchParams,
  campaignLocator: CampaignLocator,
): void => {
  const { type, userId, campaignName } = campaignLocator;
  searchParams.set("campaignType", type);
  searchParams.set("campaignName", campaignName);
  searchParams.set("campaignAuthorUserId", userId);
  if (campaignLocator.type === "data") {
    searchParams.set("formatVersion", `${campaignLocator.formatVersion}`);
    searchParams.set("roomsData", campaignLocator.roomsData);
  }
};
