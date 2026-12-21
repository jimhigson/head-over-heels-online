import { emptyObject } from "../../../utils/empty";
import { startAppListening } from "../../listenerMiddleware";
import type { AppThunk, GameRootState } from "../../store";
import { apiRequestThunk, type ApiResult } from "./apiRequestThunk";
import type { RequestKey } from "./apiSlice";

/**
 * something that can be fetched into the store, once per `Arg`
 */
export type Fetchable<Arg, Result> = {
  requestKey(arg: Arg): RequestKey;
  /**
   * the fetched result, if it is in the store
   */
  select(state: GameRootState, arg: Arg): Result | undefined;
  /**
   * fetches, puts the result in the store, and returns it - throws if it
   * can't be fetched
   */
  fetchAndStoreThunk(arg: Arg): AppThunk<Promise<Result>>;
};

export type FetchOptions = {
  /**
   * fetch again even if fetched already this session
   */
  forceRefetch?: boolean;
};

/**
 * settles once the request is no longer pending
 */
const requestSettled = (requestKey: RequestKey) =>
  new Promise<void>((resolve) => {
    startAppListening({
      predicate: (_action, state) =>
        state.api.requests[requestKey]?.type !== "pending",
      effect(_action, { unsubscribe }) {
        unsubscribe();
        resolve();
      },
    });
  });

const settledResult = <Arg, Result>(
  fetchable: Fetchable<Arg, Result>,
  arg: Arg,
  state: GameRootState,
): ApiResult<Result> => {
  const requestStatus = state.api.requests[fetchable.requestKey(arg)];
  if (requestStatus?.type === "rejected") {
    return { type: "rejected", errors: requestStatus.errors };
  }
  const maybeData = fetchable.select(state, arg);
  if (import.meta.env.DEV && maybeData === undefined) {
    throw new Error(
      `request ${fetchable.requestKey(arg)} was fulfilled but its result is not in the store`,
    );
  }
  return { type: "fulfilled", data: maybeData! };
};

/**
 * fetches into the store, once per session unless forced. Joins a fetch
 * already in flight for the same request rather than starting another
 */
export const fetchThunk =
  <Arg, Result>(
    fetchable: Fetchable<Arg, Result>,
    arg: Arg,
    { forceRefetch = false }: FetchOptions = emptyObject,
  ): AppThunk<Promise<ApiResult<Result>>> =>
  async (dispatch, getState) => {
    const requestKey = fetchable.requestKey(arg);
    const requestStatus = getState().api.requests[requestKey];

    if (requestStatus?.type === "pending") {
      await requestSettled(requestKey);
      return settledResult(fetchable, arg, getState());
    }
    if (requestStatus?.type === "fulfilled" && !forceRefetch) {
      return settledResult(fetchable, arg, getState());
    }

    return dispatch(
      apiRequestThunk(requestKey, fetchable.fetchAndStoreThunk(arg)),
    );
  };
