import type { SWRConfiguration } from "swr";

/**
 * swr options for the game and the editor
 */
export const swrConfig: SWRConfiguration = {
  // a failed request stays failed until something asks for it again:
  shouldRetryOnError: false,
};
