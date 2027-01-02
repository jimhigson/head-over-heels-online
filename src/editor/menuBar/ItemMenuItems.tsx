import { useEditorAppSelector } from "../../store/store";
import { MenuItem } from "../../ui/menuBar/MenuItem";
import { ItemActionMenuItems } from "../RoomEditingArea/contextMenu/ItemActionMenuItems";
import { SelectionMenuHeader } from "../RoomEditingArea/contextMenu/SelectionMenuHeader";
import {
  selectActiveOpenRoomId,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
} from "../slice/levelEditorSlice";

/** the item menu: what right-clicking the selected items offers */
export const ItemMenuItems = () => {
  const somethingSelected = useEditorAppSelector(
    (state) =>
      selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections(state)
        .length > 0,
  );
  const activeOpenRoomId = useEditorAppSelector(selectActiveOpenRoomId);

  return somethingSelected ?
      <>
        <SelectionMenuHeader openRoomId={activeOpenRoomId} />
        <ItemActionMenuItems />
      </>
    : <MenuItem label="No items selected" disabled onSelect={() => {}} />;
};
