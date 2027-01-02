import type { ApiResult } from "./createRequestThunks";

/**
 * the data a request gave, for callers that can't go on without it. Throws if
 * the request failed
 */
export const dataOrThrow = <Result>(
  apiResult: ApiResult<Result, unknown>,
  /**
   * says what couldn't be done. Why it failed is given as the error's cause
   */
  errorMessage: string,
): Result => {
  if (apiResult.status === "rejected") {
    throw new Error(errorMessage, { cause: apiResult.reason });
  }
  return apiResult.value;
};
