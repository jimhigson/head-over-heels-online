import type { Campaign } from "../model/modelTypes";
import {
  campaignLoaded,
  campaignRequestKey,
  requestFulfilled,
} from "../store/slices/api/apiSlice";
import { gameStarted } from "../store/slices/gameInPlay/gameInPlaySlice";
import { store } from "../store/store";

export const resetStore = () => {
  store.dispatch({ type: "@@_RESET_FOR_TESTS" });
};

/** fakes a remote campaign load and game state */
export const gameStartedWithCampaign = (campaign: Campaign<string>) => {
  store.dispatch(
    campaignLoaded({ campaignLocator: campaign.locator, campaign }),
  );
  store.dispatch(requestFulfilled(campaignRequestKey(campaign.locator)));
  // start a game with our campaign
  store.dispatch(gameStarted({ campaignLocator: campaign.locator }));
};
