import { useEditorAppSelector } from "../../../store/store";
import { MenuHeader } from "../../../ui/menuBar/MenuHeader";
import {
  selectOpenRoomRoomJson,
  selectOpenRoomSelectedJsonItems,
} from "../../slice/levelEditorSlice";
import type { OpenRoomId } from "../../slice/OpenRoom";
import { ItemTypeIcons } from "../interactivity/toolButtons/ItemTypeIcons";
import { useSelectionLabel } from "./useSelectionLabel";

export type SelectionMenuHeaderProps = {
  openRoomId: OpenRoomId;
};

/**
 * a menu's heading showing what is selected in an open room, if anything is
 */
export const SelectionMenuHeader = ({
  openRoomId,
}: SelectionMenuHeaderProps) => {
  const scenery = useEditorAppSelector(
    (state) => selectOpenRoomRoomJson(state, openRoomId)?.planet,
  );
  const selectedJsonItems = useEditorAppSelector((state) =>
    selectOpenRoomSelectedJsonItems(state, openRoomId),
  );
  const selectionLabel = useSelectionLabel(openRoomId);

  // nothing selected, or the open room was closed:
  if (selectionLabel === undefined || scenery === undefined) {
    return null;
  }

  return (
    <MenuHeader
      label={selectionLabel}
      icon={
        <ItemTypeIcons
          jsonItems={selectedJsonItems.map(([, jsonItem]) => jsonItem)}
          scenery={scenery}
        />
      }
    />
  );
};
