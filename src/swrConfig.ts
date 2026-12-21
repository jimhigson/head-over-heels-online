import type { SWRConfiguration } from "swr";

import { fetchesCountedAsLoading } from "./store/slices/assetsLoading/fetchesCountedAsLoading";

/**
 * swr options for the game and the editor
 */
export const swrConfig: SWRConfiguration = {
  // a failing request is retried a few times, backing off, before it stays failed:
  errorRetryCount: 3,
  use: [fetchesCountedAsLoading],
};
