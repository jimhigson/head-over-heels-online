import { startEditorListening } from "../../store/listenerMiddleware";
import { entries } from "../../utils/entries";
import type { EditorRoomJson } from "../editorTypes";
import { forgetRoomPreviewsImage } from "./roomPreviewsApiSlice";

/**
 * forgets the preview of every room that leaves the campaign, however it left -
 * eg deleted, merged into another, or renamed
 */
export const registerForgetRemovedRoomPreviewsListener = () =>
  startEditorListening({
    predicate: (_action, currentState, originalState) =>
      currentState.levelEditor.campaignInProgress.rooms !==
      originalState.levelEditor.campaignInProgress.rooms,
    effect(_action, { getState, getOriginalState, dispatch }) {
      const { rooms } = getState().levelEditor.campaignInProgress;
      const { rooms: previousRooms } =
        getOriginalState().levelEditor.campaignInProgress;

      for (const [roomId, room] of entries(previousRooms)) {
        if (!(roomId in rooms)) {
          forgetRoomPreviewsImage(
            { dispatch },
            {
              roomId,
              room: room as EditorRoomJson,
            },
          );
        }
      }
    },
  });
