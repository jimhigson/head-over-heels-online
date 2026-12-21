import { importOnce } from "../../../utils/importOnce";

export const importLoadCampaignDirectoryThunkOnce = importOnce(
  () => import("./loadCampaignDirectoryThunk"),
);
