import { setupHeadlessRendering } from "../../../../_testUtils/setupHeadlessRendering";
import type { Xy } from "../../../../utils/vectors/vectors";
import type {
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomRenderer,
  EditorRoomState,
} from "../../../editorTypes";

/**
 * set up for rendering editor rooms, giving a function that makes a room's
 * renderer and renders its first frame
 */
export const setupRenderRoom = async () => {
  const { makeRoomRenderer } = await setupHeadlessRendering();
  return (room: EditorRoomState, cameraAngle: Xy): EditorRoomRenderer => {
    const roomRenderer = makeRoomRenderer<EditorRoomId, EditorRoomItemId>(
      room,
      { cameraAngle },
    );
    roomRenderer.tick({ deltaMS: 0, timingRecord: undefined });
    return roomRenderer;
  };
};
