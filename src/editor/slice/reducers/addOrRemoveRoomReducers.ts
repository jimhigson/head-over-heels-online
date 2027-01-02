import type { PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";

import { exitGameRoomId } from "../../../model/json/ItemConfigMap";
import { iterateRoomJsonItemsWithIds } from "../../../model/RoomJsonItemIterators";
import { keysIter } from "../../../utils/entries";
import { first } from "../../../utils/iterators/first";
import type { DirectionXy4, Xy } from "../../../utils/vectors/vectors";
import type { EditorRoomId } from "../../editorTypes";
import { addNewRoomInPlace } from "../inPlaceMutators/addNewRoomInPlace";
import { changeCurrentRoomInPlace } from "../inPlaceMutators/changeCurrentRoomInPlace";
import { deleteRoomsInPlace } from "../inPlaceMutators/deleteRoomsInPlace";
import { editRoomsInPlace } from "../inPlaceMutators/editRoomsInPlace";
import { insertRoomInPlace } from "../inPlaceMutators/insertRoomInPlace";
import { insertRoomsBesideSelectionInPlace } from "../inPlaceMutators/insertRoomsBesideSelectionInPlace";
import { removeInboundRoomReferencesInPlace } from "../inPlaceMutators/removeInboundRoomReferencesInPlace";
import {
  selectCurrentCommittedRoomJsonFromLevelEditorState,
  selectCursorRoomIdFromLevelEditorState,
} from "../levelEditorSelectors";
import type { LevelEditorState } from "../levelEditorSlice";

export const addOrRemoveRoomReducers = {
  addRoom(
    state,
    {
      payload: { roomSize, gridPositions = [{ x: 0, y: 0 }] },
    }: PayloadAction<{ roomSize?: Xy; gridPositions?: Xy[] }>,
  ) {
    const { planet } =
      selectCurrentCommittedRoomJsonFromLevelEditorState(state);

    const { roomId: newRoomId } = addNewRoomInPlace({
      state,
      scenery: planet,
      roomSize,
      gridPositions,
    });

    changeCurrentRoomInPlace(state, newRoomId);
  },
  insertRoom(
    state,
    {
      payload: { direction, roomSize },
    }: PayloadAction<{ direction: DirectionXy4; roomSize?: Xy }>,
  ) {
    // with more of the selection than the cursor room, inserts beside all of it:
    const cursorRoomId = selectCursorRoomIdFromLevelEditorState(state);
    if (
      state.selectedRoomIds.length > 1 &&
      state.selectedRoomIds.includes(cursorRoomId)
    ) {
      insertRoomsBesideSelectionInPlace(state, direction, roomSize);
    } else {
      insertRoomInPlace(state, direction, roomSize);
    }
  },
  removeRoom(
    state,
    {
      payload: { roomId } = { roomId: undefined },
    }: PayloadAction<{ roomId?: EditorRoomId } | undefined>,
  ) {
    // delete the named room when given one, otherwise the current selection
    const roomIdsToDelete = new Set(
      roomId !== undefined ? [roomId] : state.selectedRoomIds,
    );

    const cursorRoomId = selectCursorRoomIdFromLevelEditorState(state);

    // to stay near the deleted room, find another room adjacent to it:
    const cursorRoom = state.campaignInProgress.rooms[cursorRoomId];
    const doorOrTeleporterEntry =
      first(iterateRoomJsonItemsWithIds(cursorRoom.items, "door")) ??
      first(iterateRoomJsonItemsWithIds(cursorRoom.items, "teleporter"));

    const adjacentRoom = doorOrTeleporterEntry?.[1].config.toRoom as
      EditorRoomId | undefined;

    const nextRoom = (
      (
        adjacentRoom &&
        !roomIdsToDelete.has(adjacentRoom) &&
        adjacentRoom !== exitGameRoomId
      ) ?
        adjacentRoom
      : keysIter(state.campaignInProgress.rooms).find(
          (id) => !roomIdsToDelete.has(id) && id !== exitGameRoomId,
        )) as EditorRoomId | undefined;

    if (nextRoom === undefined) {
      // refuse to delete the last room (why?)
      return;
    }

    // only move the editor's cursor when the room it is on is being deleted -
    // deleting some other room (eg from the problems dialog) shouldn't navigate
    if (roomIdsToDelete.has(cursorRoomId)) {
      changeCurrentRoomInPlace(state, nextRoom);
    }

    deleteRoomsInPlace(state, roomIdsToDelete);
    editRoomsInPlace(state, () => {
      for (const deletedRoomId of roomIdsToDelete) {
        removeInboundRoomReferencesInPlace(state, deletedRoomId);
      }
    });
  },
} satisfies SliceCaseReducers<LevelEditorState>;
