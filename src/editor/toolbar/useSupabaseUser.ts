import type { User } from "@supabase/supabase-js";
import useSWR, { mutate } from "swr";

import { importGetSupabaseUser } from "../../db/getSupabaseUser.import";
import { useAuthProviders } from "../auth/useAuthProviders";

const supabaseUserSwrKey = "supabaseUser";

const fetchSupabaseUser = async (): Promise<null | User> => {
  const { getSupabaseUser } = await importGetSupabaseUser();
  return await getSupabaseUser();
};

/**
 * check who is logged in again as soon as they are signed out, for as long as
 * the editor runs
 */
export const keepSupabaseUserUpToDate = async () => {
  const { subscribeToSigningOut } = await importGetSupabaseUser();
  subscribeToSigningOut(() => mutate(supabaseUserSwrKey));
};

// checked again on focus (eg after logging in in another tab), and on signing out:
const useSupabaseUserSwr = () => useSWR(supabaseUserSwrKey, fetchSupabaseUser);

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
