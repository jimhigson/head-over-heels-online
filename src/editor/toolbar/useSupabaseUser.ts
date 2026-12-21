import { authProvidersFetchable } from "../../store/slices/api/authProvidersFetchable";
import { supabaseUserFetchable } from "../../store/slices/api/supabaseUserFetchable";
import { useFetched } from "../../store/slices/api/useFetched";

/**
 * the logged-in user: null if known to be not logged in, undefined if not
 * known yet (or the auth server can't be reached - see
 * `useIsAuthServerUnreachable`)
 */
export const useSupabaseUser = () =>
  useFetched(supabaseUserFetchable, undefined).data;

/** checking the login failed, as the auth server couldn't be reached */
export const useIsAuthServerUnreachable = () =>
  useFetched(supabaseUserFetchable, undefined).isError;

/**
 * a function that asks the auth server again who is logged in, and how they
 * can log in, eg after it couldn't be reached
 */
export const useRetryReachingAuthServer = () => {
  const { refetch: refetchUser } = useFetched(supabaseUserFetchable, undefined);
  const { refetch: refetchAuthProviders } = useFetched(
    authProvidersFetchable,
    undefined,
  );
  return () => {
    refetchUser();
    refetchAuthProviders();
  };
};
