import { useCallback, useEffect } from "preact/hooks";

import type { SerialisableError } from "../../../utils/redux/createSerialisableErrors";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { type Fetchable, fetchThunk } from "./fetchThunk";

/**
 * pass to {@link useFetched} in place of an arg, to fetch nothing
 */
export const skipFetch = Symbol("skipFetch");

export type Fetched<Result> = {
  data: Result | undefined;
  errors: SerialisableError[] | undefined;
  isError: boolean;
  /**
   * fetching (or about to), with nothing fetched yet to show meanwhile
   */
  isLoading: boolean;
  refetch: () => void;
};

/**
 * what has been fetched for `arg`, fetching it if not fetched yet this
 * session. Components fetching the same thing share one fetch
 */
export const useFetched = <Arg, Result>(
  fetchable: Fetchable<Arg, Result>,
  /**
   * what to fetch, or skipFetch to fetch nothing
   */
  arg: Arg | typeof skipFetch,
): Fetched<Result> => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (arg !== skipFetch) {
      dispatch(fetchThunk(fetchable, arg));
    }
  }, [dispatch, fetchable, arg]);

  const data = useAppSelector((state) =>
    arg === skipFetch ? undefined : fetchable.select(state, arg),
  );
  const requestStatus = useAppSelector((state) =>
    arg === skipFetch ? undefined : (
      state.api.requests[fetchable.requestKey(arg)]
    ),
  );

  const refetch = useCallback(() => {
    if (arg !== skipFetch) {
      dispatch(fetchThunk(fetchable, arg, { forceRefetch: true }));
    }
  }, [dispatch, fetchable, arg]);

  return {
    data,
    errors:
      requestStatus?.type === "rejected" ? requestStatus.errors : undefined,
    isError: requestStatus?.type === "rejected",
    // not yet requested counts as loading, since it is about to be:
    isLoading:
      arg !== skipFetch &&
      data === undefined &&
      (requestStatus === undefined || requestStatus.type === "pending"),
    refetch,
  };
};
