import { createAction, type WithSlice } from "@reduxjs/toolkit";
import type { User } from "@supabase/supabase-js";

import { importGetEnabledAuthProviders } from "../../../db/getEnabledAuthProviders.import";
import { importGetSupabaseUser } from "../../../db/getSupabaseUser.import";
import { clearAllReducer } from "../../../utils/redux/api/clearAllReducer";
import { createApi } from "../../../utils/redux/api/createApi";
import { clearAllData } from "../clearAllData";

export const loggedIn = createAction("auth/loggedIn");
export const loggedOut = createAction("auth/loggedOut");

/**
 * who is logged in, and how they can log in - only in the editor's store
 */
export const authApi = createApi({
  name: "auth",
  endpoints: {
    /**
     * the user the auth server says is logged in, or null if none - only ever
     * the current user, so there are no args. Read it with
     * `selectLoggedInUser`, since they could have logged out since
     */
    currentUser: {
      async load() {
        return (await importGetSupabaseUser()).getSupabaseUser();
      },
    },
    /**
     * the OAuth providers the auth server accepts logins from
     */
    providers: {
      async load() {
        return (
          await importGetEnabledAuthProviders()
        ).getEnabledAuthProviders();
      },
    },
  },
  initialExtraState: {
    /**
     * true once the auth client has said that nobody is logged in
     */
    isLoggedOut: false,
  },
  extraReducers(builder) {
    builder
      .addCase(clearAllData, clearAllReducer)
      .addCase(loggedIn, (state) => {
        state.isLoggedOut = false;
      })
      .addCase(loggedOut, (state) => {
        state.isLoggedOut = true;
      });
  },
});

export const { useAuthProvidersRequest, useAuthCurrentUserRequest } = authApi;

const { selectAuthCurrentUser } = authApi;

export type StateWithAuth = WithSlice<typeof authApi.slice>;

export const selectIsLoggedOut = ({ auth: { isLoggedOut } }: StateWithAuth) =>
  isLoggedOut;

/**
 * the logged-in user, or undefined if nobody is logged in, or it isn't known
 * yet
 */
export const selectLoggedInUser = (state: StateWithAuth): undefined | User =>
  selectIsLoggedOut(state) ? undefined : (
    (selectAuthCurrentUser(state) ?? undefined)
  );
