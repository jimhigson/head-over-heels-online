import type { Provider } from "@supabase/supabase-js";
import useSWRImmutable from "swr/immutable";

import { importGetEnabledAuthProviders } from "../../db/getEnabledAuthProviders.import";
import { useFetcherCountedAsLoading } from "../../store/slices/assetsLoading/useFetcherCountedAsLoading";

const fetchAuthProviders = async (): Promise<Array<Provider>> => {
  const { getEnabledAuthProviders } = await importGetEnabledAuthProviders();
  return await getEnabledAuthProviders();
};

/**
 * the ways a user can log in
 */
export const useAuthProviders = () =>
  useSWRImmutable(
    "authProviders",
    useFetcherCountedAsLoading(fetchAuthProviders),
  );
