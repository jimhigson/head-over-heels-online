import type { EditorRoomId, EditorRoomItemId } from "../editorTypes";

/**
 * controllers whose targets are chosen together, and their room
 */
export type TargetingControllers = {
  /**
   * The room the controllers are in
   */
  roomId: EditorRoomId;
  /**
   * The items we're choosing the targets for
   */
  controllerItemIds: readonly EditorRoomItemId[];
};
