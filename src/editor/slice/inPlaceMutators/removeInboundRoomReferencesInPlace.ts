import { roomVerticalLinkHolders } from "../../../model/RoomJson";
import { iterateRoomJsonItemsWithIds } from "../../../model/RoomJsonItemIterators";
import { valuesIter } from "../../../utils/entries";
import type {
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../../editorTypes";
import type { LevelEditorState } from "../levelEditorSlice";
import { deleteItemInPlace } from "./deleteItemInPlace";

/**
 * remove every room's doors and links to a deleted room. Call this only in an
 * `editRoomsInPlace` callback, to keep undo working in the rooms it changes
 */
export const removeInboundRoomReferencesInPlace = (
  state: LevelEditorState,
  deletedRoomId: EditorRoomId,
) => {
  for (const room of valuesIter(state.campaignInProgress.rooms)) {
    const doorIdsToDelete: EditorRoomItemId[] = [];

    for (const [id, item] of iterateRoomJsonItemsWithIds(
      room.items,
      "door",
      "teleporter",
      "portableTeleporter",
    )) {
      if (item.config.toRoom === deletedRoomId) {
        if (item.type === "door") {
          doorIdsToDelete.push(id as EditorRoomItemId);
        } else {
          delete item.config.toRoom;
        }
      }
    }

    for (const doorId of doorIdsToDelete) {
      deleteItemInPlace(room as EditorRoomJson, doorId);
    }

    for (const holder of roomVerticalLinkHolders(room)) {
      if (holder.up?.room === deletedRoomId) {
        delete holder.up;
      }
      if (holder.down?.room === deletedRoomId) {
        delete holder.down;
      }
      if (holder.nonContiguousRelationship?.with.room === deletedRoomId) {
        delete holder.nonContiguousRelationship;
      }
    }
  }
};
