import type {
  BundledCampaignLocator,
  Campaign,
  DbCampaignLocator,
  UnsavedCampaignLocator,
} from "../../modelTypes";

/**
 * a campaign to verify, whether or not it has ever been saved
 */
export type VerifiableCampaign<RoomId extends string> = Campaign<
  RoomId,
  BundledCampaignLocator | DbCampaignLocator | UnsavedCampaignLocator
>;
