import { addReturnDoorInPlace } from "../../../model/inPlaceMutators/addReturnDoorInPlace";
import { nextItemId } from "../../../model/inPlaceMutators/nextItemId";
import { exitGameRoomId } from "../../../model/json/ItemConfigMap";
import { typePrefix } from "../../../model/json/typePrefix";
import { doorTargetSubRoomId } from "../../../model/map/doorTargetSubRoomId";
import { findSubRoomForItem } from "../../../model/map/itemIsInSubRoom";
import { roomGridPositions } from "../../../model/map/roomGridPositions";
import {
  type FloorBounds,
  roomFloorBounds,
} from "../../../model/roomFloorBounds";
import { subRoomById } from "../../../model/RoomJson";
import { iterateRoomJsonItemsWithIds } from "../../../model/RoomJsonItemIterators";
import { entries, keys, valuesIter } from "../../../utils/entries";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import {
  type DirectionXy4,
  oppositeDirection,
  type Xy,
  type Xyz,
  xyzEqual,
} from "../../../utils/vectors/vectors";
import type {
  EditorJsonItem,
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../../editorTypes";
import {
  selectCurrentCommittedRoomJsonFromLevelEditorState,
  selectCursorRoomIdFromLevelEditorState,
  selectCursorSubRoomIdFromLevelEditorState,
} from "../levelEditorSelectors";
import type { LevelEditorState } from "../levelEditorSlice";
import { type AddedRoom, addNewRoomInPlace } from "./addNewRoomInPlace";
import { changeCurrentRoomInPlace } from "./changeCurrentRoomInPlace";
import { cutHoleInWallsForDoorsInPlace } from "./cutHoleInWallsForDoorsInPlace";
import { editRoomsInPlace } from "./editRoomsInPlace";

const getSubRoomFloorBounds = (
  room: EditorRoomJson,
  subRoomId: string,
): FloorBounds => {
  const roomBounds = roomFloorBounds(room);

  if (subRoomId !== "*") {
    const subRoom = subRoomById(room, subRoomId);
    if (subRoom) {
      return {
        minX: Math.max(subRoom.physicalPosition.from.x, roomBounds.minX),
        maxX: Math.min(subRoom.physicalPosition.to.x, roomBounds.maxX),
        minY: Math.max(subRoom.physicalPosition.from.y, roomBounds.minY),
        maxY: Math.min(subRoom.physicalPosition.to.y, roomBounds.maxY),
      };
    }
  }

  return roomBounds;
};

const doorPositionOnWall = (
  bounds: FloorBounds,
  doorDirection: DirectionXy4,
  matchPosition: Xyz,
): Xyz => ({
  x:
    doorDirection === "left" ? bounds.maxX
    : doorDirection === "right" ? bounds.minX
    : matchPosition.x,
  y:
    doorDirection === "away" ? bounds.maxY
    : doorDirection === "towards" ? bounds.minY
    : matchPosition.y,
  z: matchPosition.z,
});

const doorWidth = 2;

const wallCentreMidpoint = (bounds: FloorBounds): Xyz => ({
  x: Math.floor((bounds.minX + bounds.maxX - doorWidth) / 2),
  y: Math.floor((bounds.minY + bounds.maxY - doorWidth) / 2),
  z: 0,
});

/**
 * a cell's doors that cross its side in `direction`: its own doors that way,
 * and the doors of other rooms coming in to it from that side
 */
export const doorsAcrossCell = (
  state: LevelEditorState,
  roomId: EditorRoomId,
  room: EditorRoomJson,
  subRoomId: string,
  direction: DirectionXy4,
) => {
  const oppositeDir = oppositeDirection(direction);

  const outDoors = iterateRoomJsonItemsWithIds(room.items, "door")
    .filter(([, door]) => door.config.direction === direction)
    .filter(
      ([, door]) =>
        findSubRoomForItem(door.position, "block", room) === subRoomId,
    )
    .toArray();

  const inboundDoors: Array<{
    doorId: EditorRoomItemId;
    door: EditorJsonItem<"door">;
    roomId: EditorRoomId;
    room: EditorRoomJson;
  }> = [];

  for (const [otherRoomId, otherRoom] of entries(
    state.campaignInProgress.rooms,
  )) {
    if (otherRoomId === roomId) {
      continue;
    }
    for (const [doorId, door] of iterateRoomJsonItemsWithIds(
      otherRoom.items,
      "door",
    )) {
      if (
        door.config.toRoom === roomId &&
        door.config.direction === oppositeDir &&
        doorTargetSubRoomId(
          state.campaignInProgress.rooms,
          otherRoomId,
          door,
        ) === subRoomId
      ) {
        inboundDoors.push({
          doorId: doorId as EditorRoomItemId,
          door: door as EditorJsonItem<"door">,
          roomId: otherRoomId,
          room: otherRoom as EditorRoomJson,
        });
      }
    }
  }

  return { outDoors, inboundDoors };
};

export type CellDoorsAcross = ReturnType<typeof doorsAcrossCell>;

/**
 * add a new room beside a cell, in `direction`: spliced into the doors that
 * cross that side if there are any, otherwise joined to the cell by a new door.
 * Call this only in an `editRoomsInPlace` callback, to keep undo working in the
 * rooms it changes
 */
export const spliceNewRoomIntoCellInPlace = (
  state: LevelEditorState,
  roomId: EditorRoomId,
  room: EditorRoomJson,
  subRoomId: string,
  direction: DirectionXy4,
  { outDoors, inboundDoors }: CellDoorsAcross,
  roomSize?: Xy,
): AddedRoom => {
  const hasDoors = outDoors.length > 0 || inboundDoors.length > 0;
  const cellBounds = getSubRoomFloorBounds(room, subRoomId);

  const { roomId: newRoomId, room: newRoom } = addNewRoomInPlace({
    state,
    scenery: room.planet,
    roomSize,
  });

  if (hasDoors) {
    for (const [outDoorId, outDoor] of outDoors) {
      const oldToRoom = outDoor.config.toRoom;

      addReturnDoorInPlace({
        rooms: state.campaignInProgress.rooms,
        fromRoomId: roomId,
        fromRoomJson: room,
        toRoomId: newRoomId,
        toRoomJson: newRoom,
        outgoingDoorEntry: [
          outDoorId as EditorRoomItemId,
          outDoor as EditorJsonItem<"door">,
        ],
      });

      outDoor.config.toRoom = newRoomId;
      delete outDoor.config.meta;

      if (
        oldToRoom === exitGameRoomId ||
        !state.campaignInProgress.rooms[oldToRoom as EditorRoomId]
      ) {
        const fwdDoorId = nextItemId(keys(newRoom.items), typePrefix.door);
        const fwdDoorPosition = doorPositionOnWall(
          roomFloorBounds(newRoom),
          direction,
          outDoor.position,
        );

        const fwdDoor: EditorJsonItem<"door"> = {
          type: "door",
          config: {
            toRoom: oldToRoom,
            direction,
          },
          position: fwdDoorPosition,
        };
        newRoom.items[fwdDoorId] = fwdDoor;

        cutHoleInWallsForDoorsInPlace(
          state,
          newRoomId,
          direction,
          fwdDoorPosition,
          false,
        );
      }
    }

    for (const {
      doorId: inDoorId,
      door: inDoor,
      roomId: inRoomId,
      room: inRoom,
    } of inboundDoors) {
      addReturnDoorInPlace({
        rooms: state.campaignInProgress.rooms,
        fromRoomId: inRoomId,
        fromRoomJson: inRoom,
        toRoomId: newRoomId,
        toRoomJson: newRoom,
        outgoingDoorEntry: [inDoorId, inDoor],
      });

      inDoor.config.toRoom = newRoomId;
      delete inDoor.config.meta;
    }
  } else {
    const centrePosition = doorPositionOnWall(
      cellBounds,
      direction,
      wallCentreMidpoint(cellBounds),
    );

    const outDoorId = nextItemId(
      keys(room.items),
      typePrefix.door,
    ) as EditorRoomItemId;
    const outDoor: EditorJsonItem<"door"> = {
      type: "door",
      config: { toRoom: newRoomId, direction },
      position: centrePosition,
    };
    room.items[outDoorId] = outDoor;

    cutHoleInWallsForDoorsInPlace(
      state,
      roomId,
      direction,
      centrePosition,
      false,
    );

    addReturnDoorInPlace({
      rooms: state.campaignInProgress.rooms,
      fromRoomId: roomId,
      fromRoomJson: room,
      toRoomId: newRoomId,
      toRoomJson: newRoom,
      outgoingDoorEntry: [outDoorId, outDoor],
    });
  }

  return { roomId: newRoomId, room: newRoom };
};

export const insertRoomInPlace = (
  state: LevelEditorState,
  direction: DirectionXy4,
  roomSize?: Xy,
): void => {
  const currentRoomId = selectCursorRoomIdFromLevelEditorState(state);
  const currentRoom = selectCurrentCommittedRoomJsonFromLevelEditorState(state);
  const oppositeDir = oppositeDirection(direction);

  const subRoomId = selectCursorSubRoomIdFromLevelEditorState(state);
  const currentSubRoomBounds = getSubRoomFloorBounds(currentRoom, subRoomId);

  const {
    outDoors: currentRoomDoorsInDirection,
    inboundDoors: inboundDoorsFromOppositeDirection,
  } = doorsAcrossCell(state, currentRoomId, currentRoom, subRoomId, direction);

  const gridPositions = roomGridPositions({
    campaign: state.campaignInProgress,
    roomId: currentRoomId,
    subRoomId: selectCursorSubRoomIdFromLevelEditorState(state),
    skipMissingRooms: true,
  }).nodes;
  const targetSpec = gridPositions.find(({ gridPosition }) =>
    xyzEqual(gridPosition, unitVectors[direction]),
  );
  const existingRoomAtTargetJson =
    targetSpec ?
      (state.campaignInProgress.rooms[targetSpec.roomId] as
        EditorRoomJson | undefined)
    : undefined;
  const existingRoomAtTarget =
    targetSpec !== undefined && existingRoomAtTargetJson !== undefined ?
      { roomId: targetSpec.roomId, room: existingRoomAtTargetJson }
    : undefined;

  const hasDoors =
    currentRoomDoorsInDirection.length > 0 ||
    inboundDoorsFromOppositeDirection.length > 0;

  if (existingRoomAtTarget) {
    if (existingRoomAtTarget.roomId === currentRoomId) {
      return;
    }

    if (hasDoors) {
      const targetSubtree = new Set<string>([existingRoomAtTarget.roomId]);
      const queue: string[] = [];
      let formsACycle = false;

      const enqueueNeighbours = (
        room: EditorRoomJson,
        skipIntercepted: boolean,
      ) => {
        for (const item of valuesIter(room.items)) {
          if (item.type !== "door") {
            continue;
          }
          if (
            skipIntercepted &&
            item.config.toRoom === currentRoomId &&
            item.config.direction === oppositeDir
          ) {
            continue;
          }
          const nextId = item.config.toRoom as EditorRoomId;
          if (nextId === currentRoomId) {
            formsACycle = true;
            return;
          }
          if (
            !targetSubtree.has(nextId) &&
            state.campaignInProgress.rooms[nextId]
          ) {
            targetSubtree.add(nextId);
            queue.push(nextId);
          }
        }
      };

      enqueueNeighbours(existingRoomAtTarget.room, true);

      while (!formsACycle && queue.length > 0) {
        const id = queue.shift()!;
        const room = state.campaignInProgress.rooms[id as EditorRoomId];
        if (room) {
          enqueueNeighbours(room as EditorRoomJson, false);
        }
      }

      if (formsACycle) {
        return;
      }

      const dirVec = unitVectors[direction];
      const wouldCollide = gridPositions.some(
        (spec) =>
          targetSubtree.has(spec.roomId) &&
          gridPositions.some(
            (other) =>
              !targetSubtree.has(other.roomId) &&
              other.gridPosition.x === spec.gridPosition.x + dirVec.x &&
              other.gridPosition.y === spec.gridPosition.y + dirVec.y &&
              other.gridPosition.z === spec.gridPosition.z + dirVec.z,
          ),
      );

      if (wouldCollide) {
        return;
      }
    }

    if (!hasDoors) {
      const centrePosition = doorPositionOnWall(
        currentSubRoomBounds,
        direction,
        wallCentreMidpoint(currentSubRoomBounds),
      );

      const outDoorId = nextItemId(
        keys(currentRoom.items),
        typePrefix.door,
      ) as EditorRoomItemId;
      const targetSubRoomId = targetSpec!.subRoomId;
      const outDoor: EditorJsonItem<"door"> = {
        type: "door",
        config: {
          toRoom: existingRoomAtTarget.roomId,
          direction,
          ...(targetSubRoomId !== "*" && {
            meta: { toSubRoom: targetSubRoomId },
          }),
        },
        position: centrePosition,
      };
      editRoomsInPlace(state, () => {
        currentRoom.items[outDoorId] = outDoor;

        cutHoleInWallsForDoorsInPlace(
          state,
          currentRoomId,
          direction,
          centrePosition,
          false,
        );

        addReturnDoorInPlace({
          rooms: state.campaignInProgress.rooms,
          fromRoomId: currentRoomId,
          fromRoomJson: currentRoom,
          toRoomId: existingRoomAtTarget.roomId,
          toRoomJson: existingRoomAtTarget.room,
          outgoingDoorEntry: [outDoorId, outDoor],
        });
      });

      changeCurrentRoomInPlace(
        state,
        existingRoomAtTarget.roomId as EditorRoomId,
      );
      return;
    }
  }

  const { roomId: newRoomId } = editRoomsInPlace(state, () =>
    spliceNewRoomIntoCellInPlace(
      state,
      currentRoomId,
      currentRoom,
      subRoomId,
      direction,
      {
        outDoors: currentRoomDoorsInDirection,
        inboundDoors: inboundDoorsFromOppositeDirection,
      },
      roomSize,
    ),
  );

  changeCurrentRoomInPlace(state, newRoomId);
};
