import { typedURLSearchParams } from "../options/queryParams";

export const isInPlaytestMode = () =>
  typedURLSearchParams().get("campaignType") === "data";
