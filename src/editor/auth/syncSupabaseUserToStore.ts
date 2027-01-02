import { importSupabaseDb } from "../../db/supabaseDb.import";
import {
  authApi,
  loggedIn,
  loggedOut,
} from "../../store/slices/auth/authApiSlice";
import { editorStore } from "../../store/store";

const { dataLoaded } = authApi.slice.actions;

/**
 * keeps the store's user, and whether they are logged in, the same as the
 * Supabase client's
 */
export const syncSupabaseUserToStore = async () => {
  (await importSupabaseDb()).supabaseDb.auth.onAuthStateChange(
    (_event, session) => {
      if (session === null) {
        // the user's data is left alone, since a request for it that is still
        // in flight could put it back anyway:
        editorStore.dispatch(loggedOut());
        return;
      }
      editorStore.dispatch(
        dataLoaded({
          endpoint: "currentUser",
          args: undefined,
          data: session.user,
        }),
      );
      editorStore.dispatch(loggedIn());
    },
  );
};
