import { isSwitchChangeableItemType } from "../../model/json/isSwitchChangeableItemType";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { SwitchChangeableItemType } from "../../model/json/SwitchItemModificationUnion";
import type {
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
} from "../editorTypes";

/**
 * an item the targets tool lets switches, buttons and timers target
 */
export type TargetsToolTargetJsonItem = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  SwitchChangeableItemType
>;

export const isTargetsToolTargetJsonItem = (
  item: EditorJsonItemUnion,
): item is TargetsToolTargetJsonItem => isSwitchChangeableItemType(item.type);
