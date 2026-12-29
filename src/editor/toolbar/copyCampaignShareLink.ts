import type { TypedURLSearchParams } from "../../options/queryParams";
import { setCampaignSearchParams } from "../../options/setCampaignSearchParams";
import { editorStore } from "../../store/store";

/** put a link that plays the campaign (as last saved) on the clipboard */
export const copyCampaignShareLink = async () => {
  const { locator } = editorStore.getState().levelEditor.campaignInProgress;
  if (locator.type === "unsaved") {
    throw new Error("an unsaved campaign has no link to share");
  }

  const url = new URL(import.meta.env.VITE_GAME_URL);
  setCampaignSearchParams(url.searchParams as TypedURLSearchParams, locator);

  await navigator.clipboard.writeText(url.toString());
};
