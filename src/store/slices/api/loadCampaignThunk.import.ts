import { importOnce } from "../../../utils/importOnce";

export const importLoadCampaignThunkOnce = importOnce(
  () => import("./loadCampaignThunk"),
);
