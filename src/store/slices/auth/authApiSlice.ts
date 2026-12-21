import { importGetEnabledAuthProviders } from "../../../db/getEnabledAuthProviders.import";
import { importGetSupabaseUser } from "../../../db/getSupabaseUser.import";
import { createApi } from "../../../utils/redux/api/createApi";
import { listenerMiddleware } from "../../listenerMiddleware";
import { clearAllData } from "../clearAllData";

/**
 * who is logged in, and how they can log in - only in the editor's store
 */
export const authApi = createApi({
  name: "auth",
  startListening: listenerMiddleware.startListening,
  endpoints: {
    /**
     * the logged-in user, or null if none - only ever the current user, so
     * there are no args
     */
    supabaseUser: {
      async load() {
        return (await importGetSupabaseUser()).getSupabaseUser();
      },
    },
    /**
     * the OAuth providers the auth server accepts logins from
     */
    authProviders: {
      async load() {
        return (
          await importGetEnabledAuthProviders()
        ).getEnabledAuthProviders();
      },
    },
  },
  extraReducers(builder) {
    builder.addCase(clearAllData, () => ({ cache: {}, requests: {} }));
  },
});

export const { useAuthProvidersRequest, useSupabaseUserRequest } = authApi;

export type StateWithAuth = Parameters<typeof authApi.selectApiData>[0];

export const selectSupabaseUser = (state: StateWithAuth) =>
  authApi.selectApiData(state, { endpoint: "supabaseUser", args: undefined });
