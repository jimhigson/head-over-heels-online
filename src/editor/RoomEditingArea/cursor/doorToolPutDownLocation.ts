import { buildRoomJsonDirectionalIndex } from "../../../game/gameState/loadRoom/buildRoomJsonDirectionalIndex";
import { floorZAtPosition } from "../../../game/gameState/loadRoom/floorZAtPosition";
import { fineXyzToBlockXyz } from "../../../game/render/projections";
import {
  areDoorsTooClose,
  doorWidth,
  isDoorInColumn,
  minStackedDoorSeparationBlocks,
} from "../../../model/json/doorStacking";
import {
  iterateRoomJsonItemsWithIds,
  roomJsonItemsIterable,
} from "../../../model/RoomJsonItemIterators";
import {
  type DirectionXy4,
  doorAlongAxis,
  perpendicularAxisXy,
  type Xyz,
} from "../../../utils/vectors/vectors";
import type {
  EditorJsonItem,
  EditorRoomJson,
  EditorUnionOfAllItemInPlayTypes,
} from "../../editorTypes";

/**
 * where along a wall something is, as blocks from start to end
 */
type WallSpan = { start: number; end: number };

const clampToSpan = (along: number, { start, end }: WallSpan) =>
  Math.max(Math.min(along, end - doorWidth), start);

/**
 * the walls and doors joined end to end along a wall, around a block of it
 */
const wallAndDoorSpan = (
  { items }: EditorRoomJson,
  doors: EditorJsonItem<"door">[],
  /**
   * the block of the wall to find the span around
   */
  position: Xyz,
  direction: DirectionXy4,
): WallSpan => {
  const alongAxis = doorAlongAxis(direction);
  const throughAxis = perpendicularAxisXy(alongAxis);
  const walls = iterateRoomJsonItemsWithIds(items, "wall")
    .map(([, wall]) => wall)
    .filter(
      (wall) =>
        wall.config.direction === direction &&
        wall.position[throughAxis] === position[throughAxis],
    )
    .toArray();
  const isFilled = (along: number) =>
    walls.some(
      (wall) =>
        wall.position[alongAxis] <= along &&
        wall.position[alongAxis] + wall.config.tiles.length > along,
    ) ||
    doors.some((door) =>
      isDoorInColumn(door, { ...position, [alongAxis]: along }, direction),
    );

  let start = position[alongAxis];
  let end = start + 1;
  while (isFilled(start - 1)) {
    start--;
  }
  while (isFilled(end)) {
    end++;
  }
  return { start, end };
};

/**
 * get the position, in blocks, where the door tool would put a door with the
 * pointer here. This is far enough above or below any doors already in the
 * same part of the wall. Undefined if a door can't go there
 */
export const doorToolPutDownLocation = (
  /**
   * the pointed-at position, in fine (px) units
   */
  pointingAtPosition: Xyz,
  /**
   * a wall, or what fills the wall above or below a door
   */
  pointingAtItem: EditorUnionOfAllItemInPlayTypes,
  direction: DirectionXy4,
  /**
   * the room, without any preview of the door being put down
   */
  roomJson: EditorRoomJson,
): undefined | Xyz => {
  const { doors, floors } = buildRoomJsonDirectionalIndex(
    roomJsonItemsIterable(roomJson),
  );
  const alongAxis = doorAlongAxis(direction);
  const pointedAtBlock = fineXyzToBlockXyz(pointingAtPosition);
  const { box } = pointingAtItem.state;
  const itemBlock = fineXyzToBlockXyz(box);

  const zMin =
    pointingAtItem.type === "wall" ?
      itemBlock.z
    : (floorZAtPosition(pointedAtBlock, {
        walls: {},
        doors,
        floors,
      }) ?? 0);

  // on a door's legs, a new door only ever goes in the space below that door:
  const zMax =
    pointingAtItem.type === "doorLegs" ?
      fineXyzToBlockXyz({ ...box, z: box.z + box.zd }).z -
      minStackedDoorSeparationBlocks
    : Infinity;

  const fits = (position: Xyz) =>
    position.z >= zMin &&
    position.z <= zMax &&
    !doors.some((door) =>
      areDoorsTooClose({ position, config: { direction } }, door),
    );

  const itemLength = Math.round(
    fineXyzToBlockXyz({ x: box.xd, y: box.yd, z: 0 })[alongAxis],
  );
  const along =
    pointingAtItem.type === "wall" ?
      // the pointer can be on the very end of the wall, which is the next block along:
      Math.max(
        Math.min(
          pointedAtBlock[alongAxis],
          itemBlock[alongAxis] + itemLength - 1,
        ),
        itemBlock[alongAxis],
      )
      // the depth of these can show beyond the blocks of the wall they fill
    : pointedAtBlock[alongAxis];
  const pointedPosition: Xyz = {
    ...pointedAtBlock,
    [alongAxis]: along,
    z: Math.max(pointedAtBlock.z, zMin),
  };

  const span = wallAndDoorSpan(roomJson, doors, pointedPosition, direction);
  if (span.end - span.start < doorWidth) {
    // wall not big enough for a door
    return undefined;
  }
  const positionInSpan = {
    ...pointedPosition,
    [alongAxis]: clampToSpan(along, span),
  };
  if (fits(positionInSpan)) {
    return positionInSpan;
  }

  if (pointingAtItem.type === "wall" && itemLength >= doorWidth) {
    // go beside the door that is in the way, in the wall pointed at:
    return {
      ...pointedPosition,
      [alongAxis]: clampToSpan(along, {
        start: itemBlock[alongAxis],
        end: itemBlock[alongAxis] + itemLength,
      }),
    };
  }

  // go as near as possible above or below the doors that are in the way:
  return doors
    .flatMap((door) => [
      door.position.z + minStackedDoorSeparationBlocks,
      door.position.z - minStackedDoorSeparationBlocks,
    ])
    .map((z): Xyz => ({ ...positionInSpan, z }))
    .filter(fits)
    .toSorted(
      (a, b) =>
        Math.abs(a.z - positionInSpan.z) - Math.abs(b.z - positionInSpan.z),
    )
    .at(0);
};
