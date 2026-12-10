import { iterateRoomJsonItemIds } from "../../model/RoomJsonItemIterators";
import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";

/**
 * a joystick's `controls` with the item added, or taken away if it already
 * controls it. A joystick without `controls` controls every charles in the
 * room, so then they are listed, as well as the change
 */
export const controlsWithTargetToggled = (
  controls: readonly EditorRoomItemId[] | undefined,
  jsonItemId: EditorRoomItemId,
  /**
   * the joystick's room
   */
  roomJson: EditorRoomJson,
): EditorRoomItemId[] => {
  const currentControls =
    controls ?? iterateRoomJsonItemIds(roomJson.items, "charles").toArray();
  return currentControls.includes(jsonItemId) ?
      currentControls.filter((id) => id !== jsonItemId)
    : [...currentControls, jsonItemId];
};
