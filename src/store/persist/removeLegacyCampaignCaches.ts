/**
 * keys that released versions cached campaigns and campaign directories under,
 * directly in localStorage. These are now kept in the persisted campaigns slice
 */
const legacyCampaignCacheKey = /^(?:campaign|campaignDirectory)\//;

const isLegacyCampaignCacheKey = (key: null | string): key is string =>
  key !== null && legacyCampaignCacheKey.test(key);

/**
 * free the localStorage space taken by the legacy campaign caches
 */
export const removeLegacyCampaignCaches = () => {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }

  // collected first, since removing renumbers the keys:
  const legacyKeys = Array.from(
    { length: window.localStorage.length },
    (_, i) => window.localStorage.key(i),
  ).filter(isLegacyCampaignCacheKey);

  for (const legacyKey of legacyKeys) {
    window.localStorage.removeItem(legacyKey);
  }
};
