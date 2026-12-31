import { consolidateItemsMap } from "../../../consolidateItems/consolidateItems";
import { nextItemIdSet } from "../../../model/inPlaceMutators/nextItemId";
import {
  candidatePartnerDoors,
  doorLinkNeedsToItemId,
} from "../../../model/json/candidatePartnerDoors";
import { roomGridPositions } from "../../../model/map/roomGridPositions";
import { dropRedundantToSubRoomInPlace } from "../../../model/map/toSubRoomRedundancy";
import {
  type FloorBounds,
  roomFloorBounds,
} from "../../../model/roomFloorBounds";
import {
  isWholeRoomSubRooms,
  roomNonContiguousRelationship,
  roomVerticalLinkHolders,
  type SubRoom,
  writeRoomNonContiguousRelationship,
} from "../../../model/RoomJson";
import {
  iterateRoomJsonItemsWithIds,
  roomJsonItemsEntriesIterable,
  roomJsonItemsIterable,
} from "../../../model/RoomJsonItemIterators";
import { wallTimes } from "../../../model/times";
import { emptyArray } from "../../../utils/empty";
import {
  entries,
  keys,
  objectEntriesIter,
  valuesIter,
} from "../../../utils/entries";
import {
  type DirectionXy4,
  oppositeDirection,
  perpendicularAxisXy,
  tangentAxis,
  type Xy,
} from "../../../utils/vectors/vectors";
import type {
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../../editorTypes";
import { selectCursorRoomFromLevelEditorState } from "../levelEditorSelectors";
import type { LevelEditorState } from "../levelEditorSlice";
import { changeCurrentRoomInPlace } from "./changeCurrentRoomInPlace";
import { deleteRoomsInPlace } from "./deleteRoomsInPlace";

/**
 * the real sub-room cells of a room (the divided form), or undefined when the
 * room is undivided - ie has no sub-rooms or only the whole-room ('*') form
 */
const dividedSubRoomsOf = (
  room: EditorRoomJson,
): Record<string, SubRoom<EditorRoomId>> | undefined => {
  const subRooms = room.meta?.subRooms;
  return subRooms !== undefined && !isWholeRoomSubRooms(subRooms) ?
      subRooms
    : undefined;
};

type RoomLayoutEntry = {
  roomId: EditorRoomId;
  room: EditorRoomJson;
  gridPosition: Xy;
  bounds: FloorBounds;
  roomWidth: number;
  roomHeight: number;
  offsetX: number;
  offsetY: number;
};

type PhysicalGridCell = {
  gridPosition: Xy;
  physicalBounds: FloorBounds;
};

const computeLayout = (
  state: LevelEditorState,
  gridPositionLookup: ReadonlyMap<EditorRoomId, Xy>,
): RoomLayoutEntry[] => {
  const cursorRoomId = selectCursorRoomFromLevelEditorState(state).roomId;
  const cursorGridPos = gridPositionLookup.get(cursorRoomId)!;

  return state.selectedRoomIds.map((roomId) => {
    const room = state.campaignInProgress.rooms[roomId] as EditorRoomJson;
    const gridPos = gridPositionLookup.get(roomId)!;
    const bounds = roomFloorBounds(room);
    const roomWidth = bounds.maxX - bounds.minX;
    const roomHeight = bounds.maxY - bounds.minY;

    const relX = gridPos.x - cursorGridPos.x;
    const relY = gridPos.y - cursorGridPos.y;

    return {
      roomId,
      room,
      gridPosition: { x: relX, y: relY },
      bounds,
      roomWidth,
      roomHeight,
      offsetX: 0,
      offsetY: 0,
    };
  });
};

const computeOffsets = (
  layout: RoomLayoutEntry[],
  cursorRoom: EditorRoomJson,
): void => {
  const cursor = layout.find(
    (e) => e.gridPosition.x === 0 && e.gridPosition.y === 0,
  )!;

  const subRooms = dividedSubRoomsOf(cursorRoom);
  const originCell =
    subRooms ?
      valuesIter(subRooms).find(
        (sr) => sr.gridPosition.x === 0 && sr.gridPosition.y === 0,
      )
    : undefined;

  const originX = originCell?.physicalPosition.from.x ?? cursor.bounds.minX;
  const originY = originCell?.physicalPosition.from.y ?? cursor.bounds.minY;
  const cellWidth =
    originCell ?
      originCell.physicalPosition.to.x - originCell.physicalPosition.from.x
    : cursor.roomWidth;
  const cellHeight =
    originCell ?
      originCell.physicalPosition.to.y - originCell.physicalPosition.from.y
    : cursor.roomHeight;

  for (const entry of layout) {
    if (entry.gridPosition.x === 0 && entry.gridPosition.y === 0) {
      entry.offsetX = 0;
      entry.offsetY = 0;
      continue;
    }

    const entryDividedSubRooms = dividedSubRoomsOf(entry.room);
    const entryOriginSubRoom =
      entryDividedSubRooms ?
        valuesIter(entryDividedSubRooms).find(
          (sr) => sr.gridPosition.x === 0 && sr.gridPosition.y === 0,
        )
      : undefined;

    if (entryOriginSubRoom) {
      const baseX = originX + entry.gridPosition.x * cellWidth;
      const baseY = originY + entry.gridPosition.y * cellHeight;
      entry.offsetX = baseX - entryOriginSubRoom.physicalPosition.from.x;
      entry.offsetY = baseY - entryOriginSubRoom.physicalPosition.from.y;
    } else {
      let baseX: number;
      if (entry.gridPosition.x > 0) {
        baseX =
          originX + cellWidth + (entry.gridPosition.x - 1) * entry.roomWidth;
      } else if (entry.gridPosition.x < 0) {
        baseX = originX + entry.gridPosition.x * entry.roomWidth;
      } else {
        baseX = originX + Math.round((cellWidth - entry.roomWidth) / 2);
      }

      let baseY: number;
      if (entry.gridPosition.y > 0) {
        baseY =
          originY + cellHeight + (entry.gridPosition.y - 1) * entry.roomHeight;
      } else if (entry.gridPosition.y < 0) {
        baseY = originY + entry.gridPosition.y * entry.roomHeight;
      } else {
        baseY = originY + Math.round((cellHeight - entry.roomHeight) / 2);
      }

      entry.offsetX = baseX - entry.bounds.minX;
      entry.offsetY = baseY - entry.bounds.minY;
    }
  }
};

/**
 * for each room merged in, the items whose ids clashed and so were renamed -
 * kept per room, since the same id can be in more than one of them
 */
type ReIdMaps = Map<EditorRoomId, Map<EditorRoomItemId, EditorRoomItemId>>;

/**
 * a door of a room being merged that leads out of the merge, and the door in
 * the room it leads to that it pairs with
 */
type OutwardDoorLink = {
  fromRoomId: EditorRoomId;
  doorId: EditorRoomItemId;
  direction: DirectionXy4;
  toRoomId: EditorRoomId;
  partnerDoorId: EditorRoomItemId;
};

/**
 * every door link leading out of the rooms being merged, paired before the
 * merge, while each is still unambiguous (or named by a `toItemId`)
 */
const outwardDoorLinks = (
  state: LevelEditorState,
  layout: RoomLayoutEntry[],
): OutwardDoorLink[] => {
  const { rooms } = state.campaignInProgress;
  const layoutRoomIds = new Set<string>(layout.map(({ roomId }) => roomId));
  return layout.flatMap(({ roomId, room }) =>
    iterateRoomJsonItemsWithIds(room.items, "door")
      .flatMap(([doorId, door]): OutwardDoorLink[] => {
        const {
          config: { toRoom, toItemId, direction },
        } = door;
        if (layoutRoomIds.has(toRoom) || !(toRoom in rooms)) {
          return emptyArray;
        }
        const candidates = candidatePartnerDoors(
          rooms,
          roomId,
          toRoom as EditorRoomId,
          direction,
        );
        const partnerDoorId =
          toItemId ??
          (candidates.length === 1 ? candidates[0].doorId : undefined);
        return partnerDoorId === undefined ? emptyArray : (
            [
              {
                fromRoomId: roomId,
                doorId: doorId as EditorRoomItemId,
                direction,
                toRoomId: toRoom as EditorRoomId,
                partnerDoorId: partnerDoorId as EditorRoomItemId,
              },
            ]
          );
      })
      .toArray(),
  );
};

/**
 * merging rooms that each linked once to the same room leaves several links
 * between the merged room and it - so name each pair's partners with `toItemId`
 * wherever more than one door now comes back, then drop any `toSubRoom` that
 * names no more than the partner door already implies
 */
const disambiguateOutwardDoorLinksInPlace = (
  state: LevelEditorState,
  mergedRoomId: EditorRoomId,
  mergedRoom: EditorRoomJson,
  links: ReadonlyArray<OutwardDoorLink>,
  reIdMaps: ReIdMaps,
): void => {
  const { rooms } = state.campaignInProgress;
  for (const {
    fromRoomId,
    doorId,
    direction,
    toRoomId,
    partnerDoorId,
  } of links) {
    const mergedDoorId = reIdMaps.get(fromRoomId)?.get(doorId) ?? doorId;
    const door = mergedRoom.items[mergedDoorId];
    const partnerDoor = rooms[toRoomId].items[partnerDoorId];
    if (door?.type !== "door" || partnerDoor?.type !== "door") {
      continue;
    }
    if (doorLinkNeedsToItemId(rooms, mergedRoomId, toRoomId, direction)) {
      door.config.toItemId = partnerDoorId;
    }
    if (
      doorLinkNeedsToItemId(
        rooms,
        toRoomId,
        mergedRoomId,
        oppositeDirection(direction),
      )
    ) {
      partnerDoor.config.toItemId = mergedDoorId;
    }
    // with its partner named, a door may imply its sub-room by itself:
    dropRedundantToSubRoomInPlace(rooms, mergedRoomId, door);
    dropRedundantToSubRoomInPlace(rooms, toRoomId, partnerDoor);
  }
};

const mergeItems = (
  cursorRoom: EditorRoomJson,
  layout: RoomLayoutEntry[],
): ReIdMaps => {
  const existingIds = new Set(keys(cursorRoom.items) as EditorRoomItemId[]);
  const reIdMaps: ReIdMaps = new Map();

  for (const entry of layout) {
    if (entry.gridPosition.x === 0 && entry.gridPosition.y === 0) {
      continue;
    }
    const reIdMap = reIdMaps.getOrInsertComputed(entry.roomId, () => new Map());

    for (const [originalId, item] of roomJsonItemsEntriesIterable(
      entry.room.items,
    )) {
      const offsetItem = {
        ...item,
        position: {
          x: item.position.x + entry.offsetX,
          y: item.position.y + entry.offsetY,
          z: item.position.z,
        },
      } as EditorJsonItemUnion;

      if (offsetItem.type === "door") {
        offsetItem.config = { ...offsetItem.config };
      }

      let newId = originalId as EditorRoomItemId;
      if (existingIds.has(newId)) {
        newId = nextItemIdSet(
          existingIds,
          originalId as string,
        ) as EditorRoomItemId;
        reIdMap.set(originalId as EditorRoomItemId, newId);
      }
      existingIds.add(newId);
      cursorRoom.items[newId] = offsetItem;
    }
  }

  return reIdMaps;
};

const removeInternalDoorsAndUpdateExternal = (
  cursorRoomId: EditorRoomId,
  cursorRoom: EditorRoomJson,
  mergedRoomIds: Set<EditorRoomId>,
  reIdMaps: ReIdMaps,
  roomIdToSubRoom: Map<EditorRoomId, string>,
  state: LevelEditorState,
): void => {
  const doorsToDelete: EditorRoomItemId[] = [];

  for (const [itemId, item] of roomJsonItemsEntriesIterable(cursorRoom.items)) {
    if (item.type !== "door") {
      continue;
    }

    if (
      mergedRoomIds.has(item.config.toRoom as EditorRoomId) ||
      item.config.toRoom === cursorRoomId
    ) {
      doorsToDelete.push(itemId as EditorRoomItemId);
    }
  }

  for (const doorId of doorsToDelete) {
    delete cursorRoom.items[doorId];
  }

  // the merged room's own doors keep their toItemId: those name doors in the
  // rooms they lead to, none of which were merged (those doors were removed)

  for (const [roomId, room] of entries(state.campaignInProgress.rooms)) {
    if (roomId === cursorRoomId) {
      continue;
    }

    for (const item of roomJsonItemsIterable(room, "door")) {
      const leadsToRoomId = item.config.toRoom as EditorRoomId;
      if (mergedRoomIds.has(leadsToRoomId)) {
        const subRoom = roomIdToSubRoom.get(item.config.toRoom as EditorRoomId);
        item.config.toRoom = cursorRoomId;
        if (subRoom !== undefined) {
          item.config.meta ??= {};
          item.config.meta.toSubRoom = subRoom;
        }
      } else if (item.config.toRoom === cursorRoomId) {
        const subRoom = roomIdToSubRoom.get(cursorRoomId);
        if (subRoom !== undefined) {
          item.config.meta ??= {};
          item.config.meta.toSubRoom = subRoom;
        }
      }

      // only a door into a merged room needs its toItemId following, by that
      // room's renames - a door to anywhere else names a door that stayed put:
      const remapped =
        item.config.toItemId === undefined ?
          undefined
        : reIdMaps
            .get(leadsToRoomId)
            ?.get(item.config.toItemId as EditorRoomItemId);
      if (remapped !== undefined) {
        item.config.toItemId = remapped;
      }
    }
  }
};

const offsetBounds = (entry: RoomLayoutEntry) => ({
  minX: entry.bounds.minX + entry.offsetX,
  maxX: entry.bounds.maxX + entry.offsetX,
  minY: entry.bounds.minY + entry.offsetY,
  maxY: entry.bounds.maxY + entry.offsetY,
});

const expandToGridCells = (layout: RoomLayoutEntry[]): PhysicalGridCell[] => {
  const cells: PhysicalGridCell[] = [];

  for (const entry of layout) {
    const isCursor = entry.gridPosition.x === 0 && entry.gridPosition.y === 0;
    const existingSubRooms = dividedSubRoomsOf(entry.room);

    if (existingSubRooms) {
      for (const subRoom of valuesIter(existingSubRooms)) {
        cells.push({
          gridPosition: {
            x: entry.gridPosition.x + subRoom.gridPosition.x,
            y: entry.gridPosition.y + subRoom.gridPosition.y,
          },
          physicalBounds:
            isCursor ?
              {
                minX: subRoom.physicalPosition.from.x,
                maxX: subRoom.physicalPosition.to.x,
                minY: subRoom.physicalPosition.from.y,
                maxY: subRoom.physicalPosition.to.y,
              }
            : {
                minX: subRoom.physicalPosition.from.x + entry.offsetX,
                maxX: subRoom.physicalPosition.to.x + entry.offsetX,
                minY: subRoom.physicalPosition.from.y + entry.offsetY,
                maxY: subRoom.physicalPosition.to.y + entry.offsetY,
              },
        });
      }
    } else {
      cells.push({
        gridPosition: entry.gridPosition,
        physicalBounds: offsetBounds(entry),
      });
    }
  }

  return cells;
};

const buildInternalPositions = (cells: PhysicalGridCell[]): Set<string> => {
  const internal = new Set<string>();

  for (const cellA of cells) {
    for (const cellB of cells) {
      if (cellA === cellB) {
        continue;
      }

      const dx = cellB.gridPosition.x - cellA.gridPosition.x;
      const dy = cellB.gridPosition.y - cellA.gridPosition.y;

      if (dx === 1 && dy === 0) {
        const boundaryX = cellA.physicalBounds.maxX;
        const overlapMinY = Math.max(
          cellA.physicalBounds.minY,
          cellB.physicalBounds.minY,
        );
        const overlapMaxY = Math.min(
          cellA.physicalBounds.maxY,
          cellB.physicalBounds.maxY,
        );

        for (let y = overlapMinY; y < overlapMaxY; y++) {
          internal.add(`left,${boundaryX},${y}`);
          internal.add(`right,${boundaryX},${y}`);
        }
      }

      if (dx === 0 && dy === 1) {
        const boundaryY = cellA.physicalBounds.maxY;
        const overlapMinX = Math.max(
          cellA.physicalBounds.minX,
          cellB.physicalBounds.minX,
        );
        const overlapMaxX = Math.min(
          cellA.physicalBounds.maxX,
          cellB.physicalBounds.maxX,
        );

        for (let x = overlapMinX; x < overlapMaxX; x++) {
          internal.add(`away,${x},${boundaryY}`);
          internal.add(`towards,${x},${boundaryY}`);
        }
      }
    }
  }

  return internal;
};

const wallAlongAxis = (direction: DirectionXy4) =>
  perpendicularAxisXy(tangentAxis(direction));

const removeInternalWalls = (
  cursorRoom: EditorRoomJson,
  internal: Set<string>,
): void => {
  const existingIds = new Set(keys(cursorRoom.items) as EditorRoomItemId[]);
  const wallsToDelete: EditorRoomItemId[] = [];

  for (const [itemId, item] of roomJsonItemsEntriesIterable(cursorRoom.items)) {
    if (item.type !== "wall") {
      continue;
    }

    const {
      config: { direction },
    } = item;
    const alongAxis = wallAlongAxis(direction);
    const times = wallTimes(item.config);
    const length = times[alongAxis] ?? 1;

    let hasInternal = false;
    for (let i = 0; i < length; i++) {
      const pos = {
        x: item.position.x + (alongAxis === "x" ? i : 0),
        y: item.position.y + (alongAxis === "y" ? i : 0),
      };
      if (internal.has(`${direction},${pos.x},${pos.y}`)) {
        hasInternal = true;
        break;
      }
    }

    if (!hasInternal) {
      continue;
    }

    wallsToDelete.push(itemId as EditorRoomItemId);

    for (let i = 0; i < length; i++) {
      const pos = {
        x: item.position.x + (alongAxis === "x" ? i : 0),
        y: item.position.y + (alongAxis === "y" ? i : 0),
      };

      if (internal.has(`${direction},${pos.x},${pos.y}`)) {
        continue;
      }

      // walls cycle through a tiles array of sprite references — pick the one for this unit
      const tileIndex = i % item.config.tiles.length;

      const newId = nextItemIdSet(existingIds, "wall") as EditorRoomItemId;
      existingIds.add(newId);

      const newWall: EditorJsonItemUnion = {
        type: "wall",
        position: { x: pos.x, y: pos.y, z: item.position.z },
        config: {
          direction,
          tiles: [item.config.tiles[tileIndex]],
        },
      } as EditorJsonItemUnion;

      cursorRoom.items[newId] = newWall;
    }
  }

  for (const id of wallsToDelete) {
    delete cursorRoom.items[id];
  }
};

const generateSubRooms = (
  cells: PhysicalGridCell[],
): Record<string, SubRoom<EditorRoomId>> => {
  const subRooms: Record<string, SubRoom<EditorRoomId>> = {};

  for (const [index, cell] of cells.entries()) {
    subRooms[index.toString()] = {
      gridPosition: cell.gridPosition,
      physicalPosition: {
        from: { x: cell.physicalBounds.minX, y: cell.physicalBounds.minY },
        to: { x: cell.physicalBounds.maxX, y: cell.physicalBounds.maxY },
      },
    };
  }

  return subRooms;
};

type VerticalLink = {
  up?: { room: EditorRoomId; subRoom?: string };
  down?: { room: EditorRoomId; subRoom?: string };
};

/**
 * read each merged sub-room's incoming vertical links from the rooms being
 * coalesced, keyed by the merged sub-room index they will live on. Must be
 * called before the cursor room's `subRooms` is rebuilt.
 */
const collectVerticalLinks = (
  layout: RoomLayoutEntry[],
  roomIdToSubRoom: ReadonlyMap<EditorRoomId, string>,
): Map<string, VerticalLink> => {
  const collected = new Map<string, VerticalLink>();

  for (const entry of layout) {
    const base = Number(roomIdToSubRoom.get(entry.roomId));
    const subRooms = entry.room.meta?.subRooms;
    if (subRooms === undefined) {
      continue;
    }

    if (isWholeRoomSubRooms(subRooms)) {
      const { up, down } = subRooms["*"];
      if (up ?? down) {
        collected.set(base.toString(), { up, down });
      }
    } else {
      let offset = 0;
      for (const { up, down } of valuesIter(subRooms)) {
        if (up ?? down) {
          collected.set((base + offset).toString(), { up, down });
        }
        offset++;
      }
    }
  }

  return collected;
};

const transferMeta = (
  cursorRoom: EditorRoomJson,
  layout: RoomLayoutEntry[],
): void => {
  for (const entry of layout) {
    if (entry.gridPosition.x === 0 && entry.gridPosition.y === 0) {
      continue;
    }

    if (entry.room.meta?.label && !cursorRoom.meta?.label) {
      cursorRoom.meta ??= {};
      cursorRoom.meta.label = entry.room.meta.label;
    }

    const entryNcr = roomNonContiguousRelationship(entry.room);
    if (
      entryNcr !== undefined &&
      roomNonContiguousRelationship(cursorRoom) === undefined
    ) {
      writeRoomNonContiguousRelationship(cursorRoom, entryNcr);
    }
  }
};

const findOriginSubRoomId = (room: EditorRoomJson): string | undefined => {
  const subRooms = dividedSubRoomsOf(room);
  if (!subRooms) {
    return undefined;
  }

  const [originId] =
    objectEntriesIter(subRooms).find(
      ([, sr]) => sr.gridPosition.x === 0 && sr.gridPosition.y === 0,
    ) ?? [];

  return originId;
};

const computeGridPositionLookup = (
  state: LevelEditorState,
): ReadonlyMap<EditorRoomId, Xy> => {
  const { roomId, subRoomId } = selectCursorRoomFromLevelEditorState(state);
  const specs = roomGridPositions({
    campaign: state.campaignInProgress,
    roomId,
    subRoomId,
    skipMissingRooms: true,
  }).nodes;

  const selectedSet = new Set(state.selectedRoomIds);

  const originSubRoomIds = new Map<EditorRoomId, string>();
  for (const selectedRoomId of selectedSet) {
    const room = state.campaignInProgress.rooms[
      selectedRoomId
    ] as EditorRoomJson;
    const originId = findOriginSubRoomId(room);
    if (originId !== undefined) {
      originSubRoomIds.set(selectedRoomId, originId);
    }
  }

  const lookup = new Map<EditorRoomId, Xy>();

  for (const spec of specs) {
    const editorRoomId = spec.roomId as EditorRoomId;
    if (!selectedSet.has(editorRoomId)) {
      continue;
    }
    if (lookup.has(editorRoomId)) {
      continue;
    }

    const originSubRoomId = originSubRoomIds.get(editorRoomId);
    if (originSubRoomId !== undefined && spec.subRoomId !== originSubRoomId) {
      continue;
    }

    lookup.set(editorRoomId, {
      x: spec.gridPosition.x,
      y: spec.gridPosition.y,
    });
  }

  return lookup;
};

/**
 * merge the selected rooms into the cursor room. Call this only in an
 * `editRoomsInPlace` callback, to keep undo working in the rooms it changes
 */
export const coalesceRoomsInPlace = (state: LevelEditorState): void => {
  const gridPositionLookup = computeGridPositionLookup(state);

  const cursorRoomId = selectCursorRoomFromLevelEditorState(state).roomId;
  const cursorRoom = state.campaignInProgress.rooms[
    cursorRoomId
  ] as EditorRoomJson;

  const layout = computeLayout(state, gridPositionLookup);
  computeOffsets(layout, cursorRoom);

  const mergedRoomIds = new Set(
    layout
      .filter((e) => !(e.gridPosition.x === 0 && e.gridPosition.y === 0))
      .map((e) => e.roomId),
  );

  const doorLinksOut = outwardDoorLinks(state, layout);
  const reIdMaps = mergeItems(cursorRoom, layout);

  const cells = expandToGridCells(layout);

  const roomIdToSubRoom = new Map<EditorRoomId, string>();
  let subRoomIndex = 0;
  for (const entry of layout) {
    roomIdToSubRoom.set(entry.roomId, subRoomIndex.toString());
    const existingSubRooms = dividedSubRoomsOf(entry.room);
    subRoomIndex += existingSubRooms ? Object.keys(existingSubRooms).length : 1;
  }

  // capture the vertical links from each merging room before the cursor room's
  // subRooms get rebuilt below
  const verticalLinks = collectVerticalLinks(layout, roomIdToSubRoom);

  removeInternalDoorsAndUpdateExternal(
    cursorRoomId,
    cursorRoom,
    mergedRoomIds,
    reIdMaps,
    roomIdToSubRoom,
    state,
  );

  const internal = buildInternalPositions(cells);
  removeInternalWalls(cursorRoom, internal);

  const mergedSubRooms = generateSubRooms(cells);
  for (const [subRoomId, { up, down }] of verticalLinks) {
    const cell = mergedSubRooms[subRoomId];
    if (cell === undefined) {
      continue;
    }
    if (up !== undefined) {
      cell.up = up;
    }
    if (down !== undefined) {
      cell.down = down;
    }
  }
  cursorRoom.meta ??= {};
  cursorRoom.meta.subRooms = mergedSubRooms;

  transferMeta(cursorRoom, layout);

  deleteRoomsInPlace(state, mergedRoomIds);
  disambiguateOutwardDoorLinksInPlace(
    state,
    cursorRoomId,
    cursorRoom,
    doorLinksOut,
    reIdMaps,
  );

  // repoint any room whose vertical link or non-contiguous relationship pointed
  // at a merged room (or at the survivor) onto the survivor's specific sub-room
  for (const [roomId, room] of entries(state.campaignInProgress.rooms)) {
    if (roomId === cursorRoomId) {
      continue;
    }

    for (const holder of roomVerticalLinkHolders(room as EditorRoomJson)) {
      for (const link of [holder.up, holder.down]) {
        if (link === undefined) {
          continue;
        }
        const cell = roomIdToSubRoom.get(link.room);
        if (cell !== undefined) {
          link.room = cursorRoomId;
          link.subRoom = cell;
        }
      }

      const ncr = holder.nonContiguousRelationship;
      if (ncr !== undefined && mergedRoomIds.has(ncr.with.room)) {
        ncr.with.room = cursorRoomId;
      }
    }
  }

  changeCurrentRoomInPlace(state, cursorRoomId);

  cursorRoom.items = consolidateItemsMap(cursorRoom.items);
};
