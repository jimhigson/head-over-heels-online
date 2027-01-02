import { importOnce } from "../../../utils/importOnce.ts";

export const importScrollDialog = importOnce(
  () => import("./ScrollDialog.tsx"),
);
