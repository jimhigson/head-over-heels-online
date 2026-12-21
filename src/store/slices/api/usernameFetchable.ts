import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import { getUsername } from "../../../db/getUsername";
import { usernameLoaded } from "./apiSlice";
import type { Fetchable } from "./fetchThunk";

/**
 * a user's display name by their user id - null if they have none
 */
export const usernameFetchable: Fetchable<string, null | string> = {
  requestKey(userId) {
    return `username/${userId}`;
  },
  select(state, userId) {
    return state.api.usernames[userId];
  },
  fetchAndStoreThunk(userId) {
    return async (dispatch) => {
      const username = await getUsername(
        await importCampaignDbClient(),
        userId,
      );
      dispatch(usernameLoaded({ userId, username }));
      return username;
    };
  },
};
