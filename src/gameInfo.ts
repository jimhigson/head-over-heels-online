import {
  type BundledCampaignLocator,
  type DbCampaignLocator,
  latestCampaignVersion,
} from "./model/modelTypes";

export const discordInviteUrl = "https://discord.gg/Se5Jznc2jm";
export const jimAtBlockstackingUserId = "2924c962-99f1-4dd2-9b9c-fef832dc991b";

/**
 * Sentinel `userId` for the bundled, original-game campaign — the one
 * that ships burnt into the source via codegen and plays offline. Real
 * supabase users have UUID userIds; this special value distinguishes
 * the built-in campaign from any user-authored one.
 */
export const originalUserId = "@@original" as const;
export const originalCampaignName = "original" as const;

/**
 * Locator for the bundled, original-game campaign.
 */
export const originalCampaignLocator: BundledCampaignLocator = {
  type: "bundled",
  userId: originalUserId,
  campaignName: originalCampaignName,
};

/**
 * Locator for the in-development sequel campaign hosted in supabase under
 * Jim's user id. Loaded via the campaigns API at runtime.
 */
export const sequelCampaignLocator: DbCampaignLocator = {
  type: "db",
  userId: jimAtBlockstackingUserId,
  // for non-release versions, this should match the number of the *next* release, so that any json format changes can appear
  // in the db at the next release version, without breaking compatibility with the current released version. After release,
  // the version number is incremented and will match this value again.
  campaignName: "sequel_28",
  version: latestCampaignVersion,
};
