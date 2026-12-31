import { store } from "../../store";
import { campaignsApi } from "./campaignsApiSlice";

export const {
  loadCampaignsByLocator,
  loadCampaignsDirectory,
  loadCampaignsLatestVersionNumber,
  postCampaignsByLocator,
} = campaignsApi.bindToStore(store);
