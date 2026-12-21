import {
  createSerialisableErrors,
  type SerialisableError,
} from "../../../utils/redux/createSerialisableErrors";
import type { AppThunk } from "../../store";
import {
  requestFulfilled,
  type RequestKey,
  requestRejected,
  requestStarted,
} from "./apiSlice";

export type ApiResult<Result> =
  | { data: Result; type: "fulfilled" }
  | { errors: SerialisableError[]; type: "rejected" };

/**
 * makes a request, keeping its status in the store while it runs and after
 * it settles. Never throws: a failure is returned as a rejected result
 */
export const apiRequestThunk =
  <Result>(
    requestKey: RequestKey,
    /**
     * makes the request, puts anything to keep into the store, and returns
     * the result - throws if the request fails
     */
    requestThunk: AppThunk<Promise<Result>>,
  ): AppThunk<Promise<ApiResult<Result>>> =>
  async (dispatch) => {
    dispatch(requestStarted(requestKey));
    try {
      const data = await dispatch(requestThunk);
      dispatch(requestFulfilled(requestKey));
      return { type: "fulfilled", data };
    } catch (e) {
      const errors = createSerialisableErrors(
        new Error(`api request ${requestKey} failed`, { cause: e }),
      );
      dispatch(requestRejected({ requestKey, errors }));
      return { type: "rejected", errors };
    }
  };
