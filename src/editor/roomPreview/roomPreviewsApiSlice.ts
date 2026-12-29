import type { WithSlice } from "@reduxjs/toolkit";

import { clearAllData } from "../../store/slices/clearAllData";
import { clearAllReducer } from "../../utils/redux/api/clearAllReducer";
import { createApi } from "../../utils/redux/api/createApi";
import type { EditorRoomId, EditorRoomJson } from "../editorTypes";
import { campaignLoaded, newCampaign } from "../slice/levelEditorSlice";

export type RoomPreviewArgs = {
  roomId: EditorRoomId;
  /**
   * the room as it is now, which decides what the picture shows
   */
  room: EditorRoomJson;
};

/**
 * draws a room, giving the picture as a data url
 */
type DrawRoomPreview = (
  roomId: EditorRoomId,
  room: EditorRoomJson,
) => Promise<string>;

let maybeDrawRoomPreview: DrawRoomPreview | undefined;

/**
 * gives the api the function that draws the previews. It is given, not imported,
 * since the store holds this api, and drawing needs the store
 */
export const registerDrawRoomPreview = (drawRoomPreview: DrawRoomPreview) => {
  maybeDrawRoomPreview = drawRoomPreview;
};

/**
 * pictures of the campaign's rooms - only in the editor's store
 */
export const roomPreviewsApi = createApi({
  name: "roomPreviews",
  endpoints: {
    /**
     * a picture of a room, as a data url
     */
    image: {
      load({ roomId, room }: RoomPreviewArgs) {
        if (import.meta.env.DEV && maybeDrawRoomPreview === undefined) {
          throw new Error("nothing is registered to draw room previews");
        }
        return maybeDrawRoomPreview!(roomId, room);
      },
      // a room has one picture, however much it is edited:
      cacheKey: ({ roomId }: RoomPreviewArgs) => roomId,
    },
  },
  extraReducers(builder) {
    // another campaign can use the same room ids for its own rooms:
    builder
      .addCase(campaignLoaded, clearAllReducer)
      .addCase(newCampaign, clearAllReducer)
      .addCase(clearAllData, clearAllReducer);
  },
});

export const { forgetRoomPreviewsImage, useRoomPreviewsImageRequest } =
  roomPreviewsApi;

export type StateWithRoomPreviews = WithSlice<typeof roomPreviewsApi.slice>;
