import { fineXyzToBlockXyz } from "../../../game/render/projections";
import { epsilon } from "../../../utils/epsilon";
import { addXyz, type Xyz } from "../../../utils/vectors/vectors";
import type {
  EditorRoomJson,
  EditorUnionOfAllItemInPlayTypes,
} from "../../editorTypes";
import type { ItemTool } from "../interactivity/Tool";
import { doorToolPutDownLocation } from "./doorToolPutDownLocation";
import { doorToolTargetDirection } from "./doorToolTargetDirection";
import type { PointingAtItem } from "./PointingAt";

/**
 * where, in blocks, the item tool would put its item down, given what the
 * pointer is on:
 *
 * - on a top face: at the pointed-at position, sitting on the item
 * - a door on a wall: inside the wall, kept within its length, and far enough
 *   above or below any doors already there
 * - any other side face: one block out from that face, so not inside the item
 *
 * undefined only when not possible to put the item down:
 *
 * - if the door tool, a location where a door can't go
 *   (not pointing at a wall or around a door in one, or there is no room)
 * - for other item tools, never returns undefined, since it doesn't check
 *   there is space for the item
 */
export const itemToolPutDownLocation = (
  /** where the pointer is, on which face of {@link pointingAtItem} */
  pointingAt: PointingAtItem,
  /** the in-play item {@link pointingAt} points at */
  pointingAtItem: EditorUnionOfAllItemInPlayTypes,
  /** the item the tool is placing */
  itemTool: ItemTool,
  /** the room pointed into, without any preview of the tool's item */
  roomJson: EditorRoomJson,
): undefined | Xyz => {
  const {
    world: {
      onItem: { face: pointingAtFace },
      position: pointingAtPosition,
    },
  } = pointingAt;

  if (pointingAtFace.z > epsilon) {
    // on top is the simple case - putdown will be at the location
    return fineXyzToBlockXyz(pointingAtPosition);
  }

  if (
    // for doors in walls, we consider a single case, since doors
    // are placed inside the wall, not projected in front of it like
    // other items would be:
    itemTool.type === "door"
  ) {
    const direction = doorToolTargetDirection(pointingAtItem);
    return direction === undefined ? undefined : (
        doorToolPutDownLocation(
          pointingAtPosition,
          pointingAtItem,
          direction,
          roomJson,
        )
      );
  }

  // item locations are based on their origin (not their centre) which means we have a bias
  // for the positions where we want to put them down relative to the surfaces being pointed
  // at which changes with the surface orientation.
  // Most of the time we will point at 'negative faces' (whose outward normal points along
  // -x or -y, 'towards' or 'right') since these are visible at default camera angle.
  // Since pointingAtFace is AA unit vector, can use it to displace pointing by one block
  // for 'negative' faces.
  // 'positive' faces need no adjustment.
  const anchorOffsetForFace = {
    x: Math.min(pointingAtFace.x, 0),
    y: Math.min(pointingAtFace.y, 0),
  };
  return addXyz(fineXyzToBlockXyz(pointingAtPosition), anchorOffsetForFace);
};
