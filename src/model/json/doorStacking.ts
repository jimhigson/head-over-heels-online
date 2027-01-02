import {
  doorAlongAxis,
  perpendicularAxisXy,
  type Xyz,
} from "../../utils/vectors/vectors";
import type { JsonItem } from "./JsonItem";

/**
 * how many blocks wide a door is, along its wall
 */
export const doorWidth = 2;

/**
 * the height of a door's frame, in blocks
 */
export const doorFrameHeightBlocks = 4;

/**
 * how far apart in z doors must be to share any of their wall. This leaves
 * room over the lower door's frame for the upper door to have legs
 */
export const minStackedDoorSeparationBlocks = doorFrameHeightBlocks + 1;

/**
 * where a door is and which wall it is in, whether or not it is in a room yet
 */
export type DoorPlacement = Pick<JsonItem<"door">, "position"> & {
  config: Pick<JsonItem<"door">["config"], "direction">;
};

/**
 * whether the door takes up this block along its wall, at any height
 */
export const isDoorInColumn = (
  { position, config }: DoorPlacement,
  /**
   * any position in the column - its z is ignored
   */
  column: Xyz,
  columnDirection: DoorPlacement["config"]["direction"],
): boolean => {
  const alongAxis = doorAlongAxis(columnDirection);
  const throughAxis = perpendicularAxisXy(alongAxis);
  return (
    config.direction === columnDirection &&
    position[throughAxis] === column[throughAxis] &&
    position[alongAxis] <= column[alongAxis] &&
    position[alongAxis] + doorWidth > column[alongAxis]
  );
};

/**
 * whether two doors share any of the same wall, at any height
 */
export const doorsShareWall = (a: DoorPlacement, b: DoorPlacement): boolean => {
  const { direction } = a.config;
  const alongAxis = doorAlongAxis(direction);
  const throughAxis = perpendicularAxisXy(alongAxis);
  return (
    b.config.direction === direction &&
    a.position[throughAxis] === b.position[throughAxis] &&
    Math.abs(a.position[alongAxis] - b.position[alongAxis]) < doorWidth
  );
};

/**
 * whether two doors share some wall, without being far enough apart in z to
 */
export const areDoorsTooClose = (a: DoorPlacement, b: DoorPlacement): boolean =>
  doorsShareWall(a, b) &&
  Math.abs(a.position.z - b.position.z) < minStackedDoorSeparationBlocks;
