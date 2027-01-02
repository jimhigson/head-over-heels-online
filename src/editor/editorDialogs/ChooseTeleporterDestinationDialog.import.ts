import { importOnce } from "../../utils/importOnce.ts";

export const importChooseTeleporterDestinationDialog = importOnce(
  () => import("./ChooseTeleporterDestinationDialog.tsx"),
);
