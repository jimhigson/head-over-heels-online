/**
 * network-first: what `fetch` gives, or if it fails (eg offline), what was
 * stored from an earlier fetch. Throws only if there is nothing stored
 */
export const fetchedOrStored = async <T>(
  fetch: () => Promise<T>,
  /**
   * from an earlier fetch, possibly in an earlier session
   */
  stored: T | undefined,
): Promise<T> => {
  try {
    return await fetch();
  } catch (e) {
    if (stored === undefined) {
      throw e;
    }
    return stored;
  }
};
