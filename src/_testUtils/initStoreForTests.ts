import type { Campaign } from "../model/modelTypes";
import { gameStarted } from "../store/slices/gameInPlay/gameInPlaySlice";
import { store } from "../store/store";

export const resetStore = () => {
  store.dispatch({ type: "@@_RESET_FOR_TESTS" });
};

/** fakes a game state, playing the given campaign */
export const gameStartedWithCampaign = (campaign: Campaign<string>) => {
  store.dispatch(gameStarted({ campaignLocator: campaign.locator }));
};
