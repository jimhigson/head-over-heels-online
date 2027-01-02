import {
  type DirectionXy4,
  nonZeroVectorClosestDirectionXy4,
} from "../../../utils/vectors/vectors";
import type { EditorUnionOfAllItemInPlayTypes } from "../../editorTypes";

/**
 * the direction of the wall that the door tool would put a door in with the
 * pointer on this item - a wall, or what fills the wall above or below a door
 * that is already there. Undefined for items it can't put doors in
 */
export const doorToolTargetDirection = (
  item: EditorUnionOfAllItemInPlayTypes,
): DirectionXy4 | undefined => {
  switch (item.type) {
    case "wall":
    case "doorLegs":
      return nonZeroVectorClosestDirectionXy4(item.config.direction);
    case "blocker":
      return item.config.wallDirection === undefined ?
          undefined
        : nonZeroVectorClosestDirectionXy4(item.config.wallDirection);
    default:
      return undefined;
  }
};
