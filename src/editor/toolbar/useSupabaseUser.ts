import {
  useAuthProvidersRequest,
  useSupabaseUserRequest,
} from "../../store/slices/auth/authApiSlice";

/**
 * the logged-in user: null if known to be not logged in, undefined if not
 * known yet (or the auth server can't be reached - see
 * `useIsAuthServerUnreachable`)
 */
export const useSupabaseUser = () => useSupabaseUserRequest().data;

/** checking the login failed, as the auth server couldn't be reached */
export const useIsAuthServerUnreachable = () =>
  useSupabaseUserRequest().isError;

/**
 * a function that asks the auth server again who is logged in, and how they
 * can log in, eg after it couldn't be reached
 */
export const useRetryReachingAuthServer = () => {
  const { requestAgain: requestUserAgain } = useSupabaseUserRequest();
  const { requestAgain: requestAuthProvidersAgain } = useAuthProvidersRequest();
  return () => {
    requestUserAgain();
    requestAuthProvidersAgain();
  };
};
