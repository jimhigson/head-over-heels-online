import {
  itemBehaviourKey,
  type ItemBehaviourKey,
} from "../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import { boxOverlapVolume, type XyzBox } from "../../utils/vectors/vectors";
import type { CollideableItem } from "../collision/aabbCollision";

export type SortableObstacle = CollideableItem &
  Pick<UnionOfAllItemInPlayTypes, ItemBehaviourKey>;

/**
 * When hitting two items simultaneously, the order for which to collide with first.
 * Lower is sooner.
 */

export const collisionsPriorityComparator = <I extends SortableObstacle>(
  a: I,
  b: I,
): number => {
  return (
    a[itemBehaviourKey].collisionOrder - b[itemBehaviourKey].collisionOrder
  );
};

/**
 * the order to handle the obstacles in: by collision order, then by how much the
 * subject overlaps them, then by id
 */
const compareObstaclesAboutPriorityAndOverlap = <I extends SortableObstacle>(
  subjectBox: Readonly<XyzBox>,
  obsA: I,
  obsB: I,
): number => {
  /*
   * the most important factor in this sort is the type of the items collided with. Less impactful items are moved
   * to the start of the ordering so that they 'protect' against more impactful ones. Eg, if landing simultaneously
   * on a block and a monster, the block should be processed first so that the monster is not touched (and the block
   * becomes the `.standingOn` property of the player)
   */
  const priorityOrder = collisionsPriorityComparator(obsA, obsB);
  if (priorityOrder !== 0) {
    return priorityOrder;
  }

  /*
   * the most-overlapped obstacle first:

   *  - when falling dragging on a stack of (non-coalesced) blocks, falling
   *    while moving towards it, and between two blocks, we don't want to switch
   *    to colliding first with a lower block the moment we start colliding with it,
   *    or else it could give an extra push up, if the mtv with it is on the corner
   *    and the vertical vector is the shortest way out of it.
   *  - likewise, if we switch too late, we can get extra boosts downwards, because
   *    a block now mostly above is collided with first, and the mtv that is shortest
   *    could be downwards, making fall more quickly
   *  - equivalent in xy plane: when walking at 45° along a row of non-coalesced
   *    blocks, boost or snag the subject along the row
   */
  const overlapOrder =
    boxOverlapVolume(subjectBox, obsB.state.box) -
    boxOverlapVolume(subjectBox, obsA.state.box);
  if (Math.abs(overlapOrder) >= 0.000_1) {
    return overlapOrder;
  }

  // these are effectively overlapped as much as each other. Arbitrarily
  // choose based on the alphabetical order of the ids. This means that
  // the order is stable between frames. Otherwise, it would flicker back
  // and forth due to floating point errors, for example if in a nest of
  // joysticks like on#blacktooth47market an moving at exactly 45 degrees,
  // so both joysticks touched have equal claim at being touched first
  return obsA.id < obsB.id ? -1 : 1;
};

/**
 * sorts the obstacles in `[start, end)` in place, ordered as
 * {@link compareObstaclesAboutPriorityAndOverlap}. An insertion sort, since a
 * move rarely collides with more than a few items
 */
export const sortObstaclesAboutPriorityAndOverlapInPlace = <
  I extends SortableObstacle,
>(
  /**
   * the subject's box, after its travel. Every @see obstacle must overlap it
   * - the order is not defined for any that don't
   */
  subjectBox: Readonly<XyzBox>,
  obstacles: I[],
  start: number,
  end: number,
): void => {
  for (let i = start + 1; i < end; i++) {
    const obstacle = obstacles[i];
    let j = i - 1;
    while (
      j >= start &&
      compareObstaclesAboutPriorityAndOverlap(
        subjectBox,
        obstacles[j],
        obstacle,
      ) > 0
    ) {
      obstacles[j + 1] = obstacles[j];
      j--;
    }
    obstacles[j + 1] = obstacle;
  }
};
