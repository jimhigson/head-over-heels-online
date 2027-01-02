import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { useCallback, useEffect } from "preact/hooks";
import { useDispatch, useSelector } from "react-redux";
import type { SetRequired } from "type-fest";

import { emptyObject } from "../../empty";
import { useStableValue } from "../../preact/useStableValue";
import type {
  SelectApiDataFor,
  SelectRequestStatusFor,
} from "./createApiSlice";
import { getRequest, type MakeRequestThunkFor } from "./createRequestThunks";
import type {
  ApiArgs,
  ApiEndpointsDefinition,
  EndpointName,
  LoadOptions,
  StateWithApiFor,
} from "./types";

export type UseRequestOptions = Partial<LoadOptions> & {
  /**
   * make no request, and give no data
   */
  skip?: boolean;
};

export type RequestResult<Result, Failure> = {
  /**
   * the last result, kept while a new request is made, and if that fails
   */
  data: Result | undefined;
  /**
   * why the last request failed, or undefined if it didn't
   */
  error: Failure | undefined;
  /**
   * making the request (or about to), with no earlier result to show meanwhile
   */
  isLoading: boolean;
  requestAgain: () => void;
};

/**
 * the hook for one endpoint. Endpoints asked with nothing can leave out args.
 * For the others, args can be undefined only if `skip` is given, since they may
 * not be known yet. If they are undefined and `skip` is false, the endpoint's
 * `load` throws, which gives a failed request
 */
export type UseRequest<Args extends ApiArgs, Data, Failure> = (
  ...params: undefined extends Args ? [args?: Args, options?: UseRequestOptions]
  : | [args: Args, options?: UseRequestOptions]
    | [args: Args | undefined, options: SetRequired<UseRequestOptions, "skip">]
) => RequestResult<Data, Failure>;

export const createUseRequest = <
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
  E extends EndpointName<Endpoints>,
>(
  selectRequestStatus: SelectRequestStatusFor<Endpoints, Name>,
  selectApiData: SelectApiDataFor<Endpoints, Name>,
  makeRequestThunk: MakeRequestThunkFor<Endpoints, Name>,
  endpoint: E,
) => {
  type State = StateWithApiFor<Endpoints, Name>;

  const useApiDispatch =
    useDispatch.withTypes<ThunkDispatch<State, unknown, UnknownAction>>();
  const useApiSelector = useSelector.withTypes<State>();

  /**
   * the endpoint's data for `args`, making the request if not made yet this
   * session. Components asking for the same thing share one request
   */
  const useRequest = (
    /**
     * what to request. Compared by their contents, so can be a new object each
     * render
     */
    latestArgs: Endpoints[E]["args"],
    { background = false, skip = false }: UseRequestOptions = emptyObject,
  ): RequestResult<Endpoints[E]["data"], Endpoints[E]["error"]> => {
    const dispatch = useApiDispatch();
    const args = useStableValue(latestArgs);

    const data = useApiSelector((state) =>
      skip ? undefined : selectApiData(state, { endpoint, args }),
    );
    const requestStatus = useApiSelector((state) =>
      skip ? undefined : (
        selectRequestStatus(state, getRequest<Endpoints, E>(endpoint, args))
      ),
    );

    const makeRequest = useCallback(() => {
      if (!skip) {
        dispatch(makeRequestThunk(endpoint, args, { background }));
      }
    }, [dispatch, args, background, skip]);

    useEffect(makeRequest, [makeRequest]);

    const isRequested = requestStatus !== undefined;
    useEffect(() => {
      // what was requested could be forgotten while this is mounted:
      if (!isRequested) {
        makeRequest();
      }
    }, [makeRequest, isRequested]);

    const requestAgain = useCallback(() => {
      if (!skip) {
        dispatch(
          makeRequestThunk(endpoint, args, {
            background,
            forceNewRequest: true,
          }),
        );
      }
    }, [dispatch, args, background, skip]);

    return {
      data,
      error:
        requestStatus?.type === "rejected" ? requestStatus.error : undefined,
      // not yet requested counts as loading, since it is about to be:
      isLoading:
        !skip &&
        data === undefined &&
        (requestStatus === undefined || requestStatus.type === "pending"),
      requestAgain,
    };
  };

  return useRequest;
};
