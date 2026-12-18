import type { BareFetcher, Middleware } from "swr";

import { useAppDispatch } from "../../hooks";
import { withFetchCountedThunk } from "./withFetchCountedThunk";

/**
 * swr middleware that counts every fetch as a request in flight while it runs,
 * so the loading indicator shows
 */
export const fetchesCountedAsLoading: Middleware =
  (useSWRNext) => (key, fetcher, config) => {
    const dispatch = useAppDispatch();
    return useSWRNext(
      key,
      fetcher === null ? null : (
        (...fetcherArgs: Parameters<BareFetcher>) =>
          dispatch(
            withFetchCountedThunk(async () => await fetcher(...fetcherArgs)),
          )
      ),
      config,
    );
  };
