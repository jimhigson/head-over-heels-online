import { importSupabaseDb } from "../../db/supabaseDb.import";
import { authApi } from "../../store/slices/auth/authApiSlice";
import { editorStore } from "../../store/store";

const { dataLoaded } = authApi.slice.actions;

/**
 * keeps the store's user the same as the Supabase client's
 */
export const syncSupabaseUserToStore = async () => {
  (await importSupabaseDb()).supabaseDb.auth.onAuthStateChange(
    (_event, session) => {
      editorStore.dispatch(
        dataLoaded({
          endpoint: "supabaseUser",
          args: undefined,
          data: session?.user ?? null,
        }),
      );
    },
  );
};
