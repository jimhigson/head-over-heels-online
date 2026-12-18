import { mutate } from "swr";

import type { Campaign } from "../model/modelTypes";
import { campaignSwrKey } from "../store/slices/campaigns/campaignSwrKey";
import { gameStarted } from "../store/slices/gameInPlay/gameInPlaySlice";
import { store } from "../store/store";

export const resetStore = () => {
  store.dispatch({ type: "@@_RESET_FOR_TESTS" });
};

/** fakes a remote campaign load and game state */
export const gameStartedWithCampaign = (campaign: Campaign<string>) => {
  mutate(campaignSwrKey(campaign.locator), campaign, { revalidate: false });
  // start a game with our campaign
  store.dispatch(gameStarted({ campaignLocator: campaign.locator }));
};
