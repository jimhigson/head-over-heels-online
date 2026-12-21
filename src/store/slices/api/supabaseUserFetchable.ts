import type { User } from "@supabase/supabase-js";

import { importGetSupabaseUser } from "../../../db/getSupabaseUser.import";
import { supabaseUserChanged } from "./apiSlice";
import type { Fetchable } from "./fetchThunk";

/**
 * the logged-in user, or null if none
 */
export const supabaseUserFetchable: Fetchable<void, null | User> = {
  requestKey() {
    return "supabaseUser";
  },
  select(state) {
    return state.api.supabaseUser;
  },
  fetchAndStoreThunk() {
    return async (dispatch) => {
      const { getSupabaseUser } = await importGetSupabaseUser();
      const user = await getSupabaseUser();
      dispatch(supabaseUserChanged(user));
      return user;
    };
  },
};
