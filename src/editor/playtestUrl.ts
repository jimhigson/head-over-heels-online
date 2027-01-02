import { makeDataCampaignLocator } from "../columnar/makeDataCampaignLocator";
import type { TypedURLSearchParams } from "../options/queryParams";
import { setCampaignSearchParams } from "../options/setCampaignSearchParams";
import type { EditorRootState } from "../store/store";
import type { PlaytestOptions } from "./PlaytestOptions";
import {
  selectCurrentCampaignInProgress,
  selectCursorRoomId,
} from "./slice/levelEditorSlice";

/**
 * what the game is told about a campaign that has never been saved
 */
const unsavedCampaignAuthorAndName = { userId: "anon", campaignName: "" };

/** the game url that plays the editor's open campaign, unsaved */
export const playtestUrl = async (
  state: EditorRootState,
  { baseUrl, fromStart, playAsHeels }: PlaytestOptions,
): Promise<string> => {
  const { rooms, locator } = selectCurrentCampaignInProgress(state);
  const url = new URL(baseUrl, window.location.href);
  const searchParams = url.searchParams as TypedURLSearchParams;
  searchParams.set("cheats", "1");
  if (playAsHeels) {
    searchParams.set("playAsHeels", "1");
  }
  // last, so the readable part of the url comes first:
  setCampaignSearchParams(
    searchParams,
    await makeDataCampaignLocator(
      rooms,
      locator.type === "unsaved" ? unsavedCampaignAuthorAndName : locator,
    ),
  );
  if (!fromStart) {
    url.hash = selectCursorRoomId(state);
  }
  return url.toString();
};

/**
 * open the game in a new tab, without an opener, so the game runs in its own
 * process
 */
export const openPlaytest = (url: string): void => {
  window.open(url, "_blank", "noopener");
};
