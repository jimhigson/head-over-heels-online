import { useAppDispatch } from "../../hooks";
import { withFetchCountedThunk } from "./withFetchCountedThunk";

/**
 * a swr fetcher that is counted as a request in flight while it runs, so the
 * loading indicator shows
 */
export const useFetcherCountedAsLoading = <Key, Data>(
  fetcher: (key: Key) => Promise<Data>,
) => {
  const dispatch = useAppDispatch();
  return (key: Key) => dispatch(withFetchCountedThunk(() => fetcher(key)));
};
