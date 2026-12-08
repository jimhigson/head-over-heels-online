import { isJoystickControllable } from "../../game/itemBehaviours/isJoystickControllable";
import type {
  EditorRoomItemId,
  EditorUnionOfAllItemInPlayTypes,
} from "../editorTypes";
import type { TargetersType } from "./targetersOf";
import { isTargetsToolTargetType } from "./targetOptionSettings";

/**
 * whether the targets tool can make the targeters target the item: joysticks
 * control items that face and walk, the others the types the tool covers.
 * Nothing targets itself
 */
export const isTargetableInTargetsTool = (
  item: EditorUnionOfAllItemInPlayTypes,
  targetersType: TargetersType,
  targeterIds: ReadonlySet<EditorRoomItemId>,
): boolean =>
  item.jsonItemId !== undefined &&
  !targeterIds.has(item.jsonItemId) &&
  (targetersType === "joysticks" ?
    isJoystickControllable(item)
  : isTargetsToolTargetType(item.type));
