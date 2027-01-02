import type { CampaignLocator } from "../../../model/modelTypes";
import type { TypedURLSearchParams } from "../../../options/queryParams";
import { setCampaignSearchParams } from "../../../options/setCampaignSearchParams";
import { openExternal } from "../../../utils/tauri/openExternalLink";
import type { GameApi } from "../../GameApi";
import { isInPlaytestMode } from "../../isInPlaytestMode";

/**
 * a playtested campaign is already in the editor, which can't be told apart
 * there from any other
 */
export const canOpenInEditor = () => !isInPlaytestMode();

/**
 * for linking back to the editor from the cheats menu - makes a link to a room
 * in the editor, to edit this campaign from here
 */
const openRoomInEditorUrl = <RoomId extends string>(
  /**
   * where the editor is served from, absolute or relative to this page
   */
  editorBaseUrl: string,
  campaignLocator: CampaignLocator,
  roomId: RoomId,
): string => {
  const url = new URL(editorBaseUrl, window.location.href);
  setCampaignSearchParams(
    url.searchParams as TypedURLSearchParams,
    campaignLocator,
  );
  url.hash = encodeURIComponent(roomId);
  return url.toString();
};

/**
 * open the room being played, in the latest version of its campaign, in the editor
 */
export const openCurrentRoomInEditor = <RoomId extends string>(
  gameApi: GameApi<RoomId>,
) => {
  const maybeRoom = gameApi.currentRoom;
  if (import.meta.env.DEV && maybeRoom === undefined) {
    throw new Error("opening in the editor needs a room being played");
  }
  openExternal(
    openRoomInEditorUrl(
      import.meta.env.VITE_EDITOR_URL,
      gameApi.gameState.campaign.locator,
      maybeRoom!.id,
    ),
  );
};

if (import.meta.vitest !== undefined) {
  const { afterEach, expect, test, vi } = import.meta.vitest;

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("names the campaign and room in an editor served beside the game", () => {
    vi.stubGlobal("window", {
      location: { href: "https://example.com/?cheats=1#moonbase2" },
    });

    expect(
      openRoomInEditorUrl(
        "/editor/",
        {
          type: "bundled",
          userId: "@@original",
          campaignName: "original",
          version: -1,
        },
        "blacktooth1",
      ),
    ).toBe(
      "https://example.com/editor/?campaignType=bundled&campaignName=original&campaignAuthorUserId=%40%40original#blacktooth1",
    );
  });

  test("escapes a room id's characters in an editor on its own origin", () => {
    vi.stubGlobal("window", { location: { href: "https://example.com/" } });

    expect(
      openRoomInEditorUrl(
        "https://ed.example.com/",
        { type: "db", userId: "user-1", campaignName: "my rooms", version: 3 },
        "café#1",
      ),
    ).toBe(
      "https://ed.example.com/?campaignType=db&campaignName=my+rooms&campaignAuthorUserId=user-1#caf%C3%A9%231",
    );
  });
}
