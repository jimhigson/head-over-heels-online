import type { User } from "@supabase/supabase-js";
import { mutate } from "swr";
import useSWRImmutable from "swr/immutable";

import { importGetSupabaseUser } from "../../db/getSupabaseUser.import";
import { useFetcherCountedAsLoading } from "../../store/slices/assetsLoading/useFetcherCountedAsLoading";
import { useAuthProviders } from "../auth/useAuthProviders";

const supabaseUserSwrKey = "supabaseUser";

const fetchSupabaseUser = async (): Promise<null | User> => {
  const { getSupabaseUser } = await importGetSupabaseUser();
  return await getSupabaseUser();
};

/**
 * keep the cached user current as they log in or out, for as long as the
 * editor runs
 */
export const keepSupabaseUserUpToDate = async () => {
  const { subscribeToSupabaseUser } = await importGetSupabaseUser();
  subscribeToSupabaseUser((user) =>
    mutate(supabaseUserSwrKey, user, { revalidate: false }),
  );
};

// fetched once - logging in or out updates it, via keepSupabaseUserUpToDate:
const useSupabaseUserSwr = () =>
  useSWRImmutable(
    supabaseUserSwrKey,
    useFetcherCountedAsLoading(fetchSupabaseUser),
  );

/**
 * the logged-in user: null if known to be not logged in, undefined if not
 * known yet (or the auth server can't be reached - see
 * `useIsAuthServerUnreachable`)
 */
export const useSupabaseUser = () => useSupabaseUserSwr().data;

export const useIsLoggedIn = () => {
  const user = useSupabaseUser();
  return user !== null && user !== undefined;
};

/** checking the login failed, as the auth server couldn't be reached */
export const useIsAuthServerUnreachable = () =>
  useSupabaseUserSwr().error !== undefined;

/**
 * a function that asks the auth server again who is logged in, and how they
 * can log in, eg after it couldn't be reached
 */
export const useRetryReachingAuthServer = () => {
  const { mutate: refetchUser } = useSupabaseUserSwr();
  const { mutate: refetchAuthProviders } = useAuthProviders();
  return () => {
    refetchUser();
    refetchAuthProviders();
  };
};
