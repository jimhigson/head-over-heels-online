import { plural } from "../utils/plural";
import type { EditorJsonItemUnion, EditorRoomItemId } from "./editorTypes";

/**
 * summarises json items, eg "block ‘b’" for one item, "2 blocks" when all the
 * same type, or "3 items" when the types differ
 */
export const jsonItemsLabel = (
  /**
   * at least one item, with its id
   */
  jsonItems: readonly (readonly [EditorRoomItemId, EditorJsonItemUnion])[],
): string => {
  if (jsonItems.length === 1) {
    const [[id, { type }]] = jsonItems;
    return `${type} ‘${id}’`;
  }

  const [[, { type: firstType }]] = jsonItems;
  return jsonItems.every(([, { type }]) => type === firstType) ?
      `${jsonItems.length} ${plural(firstType)}`
    : `${jsonItems.length} items`;
};
