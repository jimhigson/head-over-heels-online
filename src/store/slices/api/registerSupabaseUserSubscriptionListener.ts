import { importGetSupabaseUser } from "../../../db/getSupabaseUser.import";
import { startAppListening } from "../../listenerMiddleware";
import { requestStarted, supabaseUserChanged } from "./apiSlice";

/**
 * once the logged-in user is first asked for, keeps it current in the store
 * as they log in or out
 */
export const registerSupabaseUserSubscriptionListener = () =>
  startAppListening({
    predicate: (action) =>
      requestStarted.match(action) && action.payload === "supabaseUser",
    async effect(_action, { dispatch, unsubscribe }) {
      // one subscription, for the life of the app:
      unsubscribe();
      const { subscribeToSupabaseUser } = await importGetSupabaseUser();
      subscribeToSupabaseUser((user) => dispatch(supabaseUserChanged(user)));
    },
  });
