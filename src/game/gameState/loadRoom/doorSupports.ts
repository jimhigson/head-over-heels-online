import type { ItemInPlayConfig } from "../../../model/itemInPlay/ItemInPlay";
import {
  doorFrameHeightBlocks,
  type DoorPlacement,
  doorWidth,
  isDoorInColumn,
} from "../../../model/json/doorStacking";
import { addXyz, doorAlongAxis } from "../../../utils/vectors/vectors";

/**
 * one of the blocks along a wall that a door is in, and how the room's other
 * doors share it
 */
export type DoorBlock = {
  /**
   * blocks along the wall from the door's position
   */
  alongWall: number;
  /**
   * whether another door is anywhere above this block
   */
  isUnderDoor: boolean;
  /**
   * the z of the top of the nearest door below, or undefined if there is none
   */
  doorBelowTopZ: number | undefined;
};

/**
 * the blocks along its wall that a door is in, in order
 */
export const doorBlocks = (
  door: DoorPlacement,
  roomDoors: readonly DoorPlacement[],
): DoorBlock[] => {
  const {
    position,
    config: { direction },
  } = door;
  return Array.from({ length: doorWidth }, (_, alongWall) => {
    const column = addXyz(position, { [doorAlongAxis(direction)]: alongWall });
    const doorZs = roomDoors
      .filter((roomDoor) => isDoorInColumn(roomDoor, column, direction))
      .map((roomDoor) => roomDoor.position.z);
    const zsBelow = doorZs.filter((z) => z < position.z);
    return {
      alongWall,
      isUnderDoor: doorZs.some((z) => z > position.z),
      doorBelowTopZ:
        zsBelow.length === 0 ?
          undefined
        : Math.max(...zsBelow) + doorFrameHeightBlocks,
    };
  });
};

/**
 * legs that stand at one height, under some or all of a door
 */
export type DoorLegsSection = {
  part: ItemInPlayConfig<"doorLegs">["part"];
  /**
   * blocks along the wall from the door's position
   */
  startAlongWall: number;
  /**
   * how many blocks along the wall the legs are
   */
  blockCount: number;
  /**
   * the z the legs start from
   */
  standsOnZ: number;
  isOnDoor: boolean;
};

/**
 * the legs under a door: one section, or one per block where the blocks
 * stand on things at different heights
 */
export const doorLegsSections = (
  blocks: DoorBlock[],
  floorZ: number,
): DoorLegsSection[] => {
  const [nearBlock, farBlock] = blocks;
  return nearBlock.doorBelowTopZ === farBlock.doorBelowTopZ ?
      [
        {
          part: "whole",
          startAlongWall: 0,
          blockCount: doorWidth,
          standsOnZ: nearBlock.doorBelowTopZ ?? floorZ,
          isOnDoor: nearBlock.doorBelowTopZ !== undefined,
        },
      ]
    : blocks.map(({ alongWall, doorBelowTopZ }) => ({
        part: alongWall === 0 ? "near" : "far",
        startAlongWall: alongWall,
        blockCount: 1,
        standsOnZ: doorBelowTopZ ?? floorZ,
        isOnDoor: doorBelowTopZ !== undefined,
      }));
};
