import { useEditorAppSelector } from "../../../store/store";
import { jsonItemsLabel } from "../../jsonItemsLabel";
import { selectOpenRoomSelectedJsonItems } from "../../slice/levelEditorSlice";
import type { OpenRoomId } from "../../slice/OpenRoom";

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
    return selectedJsonItems.length === 0 ?
        undefined
      : jsonItemsLabel(selectedJsonItems);
  });
