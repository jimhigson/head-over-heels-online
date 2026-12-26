import { importOnce } from "../../../utils/importOnce";

export const importLoadCampaignRowOnce = importOnce(
  () => import("./loadCampaignRow"),
);
