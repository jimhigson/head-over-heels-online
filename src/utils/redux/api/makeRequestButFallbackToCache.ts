/**
 * downloads the latest or, if that fails (eg offline), gives the copy saved
 * last time. Throws if there is no saved copy
 */
export const makeRequestButFallbackToCache = async <T>(
  /**
   * does the download - throws if it fails
   */
  makeRequest: () => Promise<T>,
  /**
   * the copy saved last time, if there is one
   */
  cachedVersion: T | undefined,
): Promise<T> => {
  try {
    return await makeRequest();
  } catch (e) {
    if (cachedVersion === undefined) {
      throw e;
    }
    return cachedVersion;
  }
};
