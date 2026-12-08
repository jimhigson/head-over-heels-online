import { useEditorAppSelector } from "../../../store/store";
import { selectOpenRoomSelectedJsonItems } from "../../slice/levelEditorSlice";
import type { OpenRoomId } from "../../slice/OpenRoom";

/**
 * an item type as a plural noun, eg "switches" for "switch"
 */
const pluralItemType = (type: string): string =>
  type.endsWith("s") ? type
  : type.endsWith("ch") ? `${type}es`
  : /[^aeiou]y$/.test(type) ? `${type.slice(0, -1)}ies`
  : `${type}s`;

/**
 * summarises an open room's selection, eg "block ‘b’" for one item, "2 blocks"
 * when all the same type, or "3 items" when the types differ. Undefined when
 * nothing is selected
 */
export const useSelectionLabel = (openRoomId: OpenRoomId): string | undefined =>
  useEditorAppSelector((state) => {
    const selectedJsonItems = selectOpenRoomSelectedJsonItems(
      state,
      openRoomId,
    );

    if (selectedJsonItems.length === 0) {
      return undefined;
    }
    if (selectedJsonItems.length === 1) {
      const [[id, { type }]] = selectedJsonItems;
      return `${type} ‘${id}’`;
    }

    const [[, { type: firstType }]] = selectedJsonItems;
    return selectedJsonItems.every(([, { type }]) => type === firstType) ?
        `${selectedJsonItems.length} ${pluralItemType(firstType)}`
      : `${selectedJsonItems.length} items`;
  });
