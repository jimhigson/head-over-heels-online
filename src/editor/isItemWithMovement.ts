import { isItemTypeWithConfigField } from "../model/json/itemConfigEnumerableValues";
import type {
  EditorJsonItemUnion,
  EditorJsonItemWithMovement,
} from "./editorTypes";

export const isItemWithMovement = (
  item: EditorJsonItemUnion,
): item is EditorJsonItemWithMovement =>
  isItemTypeWithConfigField(item.type, "movement");
