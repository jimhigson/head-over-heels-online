import type { Provider } from "@supabase/supabase-js";

import { importGetEnabledAuthProviders } from "../../../db/getEnabledAuthProviders.import";
import { authProvidersLoaded } from "./apiSlice";
import type { Fetchable } from "./fetchThunk";

/**
 * the OAuth providers the auth server accepts logins from
 */
export const authProvidersFetchable: Fetchable<void, Array<Provider>> = {
  requestKey() {
    return "authProviders";
  },
  select(state) {
    return state.api.authProviders;
  },
  fetchAndStoreThunk() {
    return async (dispatch) => {
      const { getEnabledAuthProviders } = await importGetEnabledAuthProviders();
      const authProviders = await getEnabledAuthProviders();
      dispatch(authProvidersLoaded(authProviders));
      return authProviders;
    };
  },
};
