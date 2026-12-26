import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { useCallback, useEffect } from "preact/hooks";
import { useDispatch, useSelector } from "react-redux";

import type { SerialisableError } from "../createSerialisableErrors";
import type { ApiSliceFor, SelectApiDataFor } from "./createApiSlice";
import { getRequest, type MakeRequestThunkFor } from "./createRequestThunks";
import type {
  ApiArgs,
  ApiEndpointsDefinition,
  EndpointName,
  StateWithApiFor,
} from "./types";

/**
 * pass to an endpoint's hook in place of its args, to request nothing
 */
export const skipRequest = Symbol("skipRequest");

export type RequestResult<Result> = {
  /**
   * the last result, kept while a new request is made, and if that fails
   */
  data: Result | undefined;
  errors: SerialisableError[] | undefined;
  isError: boolean;
  /**
   * making the request (or about to), with no earlier result to show meanwhile
   */
  isLoading: boolean;
  requestAgain: () => void;
};

/**
 * the hook for one endpoint. Endpoints asked with nothing can leave out args
 */
export type UseRequest<Args extends ApiArgs, Data> = (
  ...params: undefined extends Args ? [args?: Args | typeof skipRequest]
  : [args: Args | typeof skipRequest]
) => RequestResult<Data>;

export const createUseRequest = <
  Endpoints extends ApiEndpointsDefinition,
  Name extends string,
  E extends EndpointName<Endpoints>,
>(
  { selectors: { selectRequestStatus } }: ApiSliceFor<Endpoints, Name>,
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
     * what to request, or skipRequest to request nothing. Memoise objects:
     * a new one each render re-runs the request check
     */
    args: Endpoints[E]["args"] | typeof skipRequest,
  ): RequestResult<Endpoints[E]["data"]> => {
    const dispatch = useApiDispatch();

    useEffect(() => {
      if (args !== skipRequest) {
        dispatch(makeRequestThunk(endpoint, args));
      }
    }, [dispatch, args]);

    const data = useApiSelector((state) =>
      args === skipRequest ? undefined : (
        selectApiData(state, { endpoint, args })
      ),
    );
    const requestStatus = useApiSelector((state) =>
      args === skipRequest ? undefined : (
        selectRequestStatus(state, getRequest<Endpoints, E>(endpoint, args))
      ),
    );

    const requestAgain = useCallback(() => {
      if (args !== skipRequest) {
        dispatch(makeRequestThunk(endpoint, args, { forceNewRequest: true }));
      }
    }, [dispatch, args]);

    return {
      data,
      errors:
        requestStatus?.type === "rejected" ? requestStatus.errors : undefined,
      isError: requestStatus?.type === "rejected",
      // not yet requested counts as loading, since it is about to be:
      isLoading:
        args !== skipRequest &&
        data === undefined &&
        (requestStatus === undefined || requestStatus.type === "pending"),
      requestAgain,
    };
  };

  return useRequest;
};
