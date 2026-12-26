import { importOnce } from "../../../utils/importOnce";

export const importLoadCampaignDirectoryOnce = importOnce(
  () => import("./loadCampaignDirectory"),
);
