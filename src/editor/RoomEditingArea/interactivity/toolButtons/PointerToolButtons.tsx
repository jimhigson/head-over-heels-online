import { useEditorAppSelector } from "../../../../store/store";
import {
  selectOpenRoomRoomJson,
  selectOpenRoomSelectedJsonItems,
} from "../../../slice/levelEditorSlice";
import { useSelectionLabel } from "../../contextMenu/useSelectionLabel";
import { useOpenRoomPane } from "../../useOpenRoomPane";
import { ItemTypeIcons } from "./ItemTypeIcons";

/**
 * what is selected in this open room
 */
export const PointerToolButtons = () => {
  const { openRoomId } = useOpenRoomPane();
  const scenery = useEditorAppSelector(
    (state) => selectOpenRoomRoomJson(state, openRoomId)?.planet,
  );
  const openRoomSelectedJsonItems = useEditorAppSelector((state) =>
    selectOpenRoomSelectedJsonItems(state, openRoomId),
  );
  const selectionLabel = useSelectionLabel(openRoomId);

  // nothing selected, or the open room was closed:
  if (selectionLabel === undefined || scenery === undefined) {
    return null;
  }

  return (
    <span class="inline-flex items-center gap-x-1 self-center text-lightGrey">
      <ItemTypeIcons
        jsonItems={openRoomSelectedJsonItems.map(([, jsonItem]) => jsonItem)}
        scenery={scenery}
      />
      <span class="text-single-line">{selectionLabel} selected</span>
    </span>
  );
};
