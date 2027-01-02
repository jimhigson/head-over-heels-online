import { useCallback } from "preact/hooks";

import { useAppDispatch } from "../../../store/hooks";
import { useEditorAppSelector } from "../../../store/store";
import { ContextMenu } from "../../../ui/command/ContextMenu";
import type { Xy } from "../../../utils/vectors/vectors";
import {
  closeItemContextMenu,
  selectOpenRoomContextMenu,
} from "../../slice/levelEditorSlice";
import { useOpenRoomPane } from "../useOpenRoomPane";
import { useEditorViewport } from "../viewport/EditorViewportProvider";
import { ItemActionMenuItems } from "./ItemActionMenuItems";
import { SelectionMenuHeader } from "./SelectionMenuHeader";
import { TargetsToolMenuItems } from "./TargetsToolMenuItems";

export type ItemContextMenuProps = {
  /** the element the room is rendered into, used to anchor the menu to the cursor */
  renderArea: HTMLDivElement | null;
};

/**
 * Bridges the editor store to the generic `ContextMenu`: opens from the stored
 * open room's `contextMenu`, converts its position to a viewport point, and shows
 * the available actions.
 */
export const ItemContextMenu = ({ renderArea }: ItemContextMenuProps) => {
  const dispatch = useAppDispatch();
  const { openRoomId } = useOpenRoomPane();
  const contextMenu = useEditorAppSelector((state) =>
    selectOpenRoomContextMenu(state, openRoomId),
  );
  const viewport = useEditorViewport();

  const close = useCallback(() => dispatch(closeItemContextMenu()), [dispatch]);

  const contextMenuScrXy = contextMenu?.scrXy;
  // the menu's position is in engine (projection-space) coordinates - convert
  // to a page point via the viewport's transform:
  const anchor = useCallback((): Xy => {
    if (contextMenuScrXy === undefined || renderArea === null) {
      return { x: 0, y: 0 };
    }
    const rect = renderArea.getBoundingClientRect();
    const panePoint = viewport.toScreen(contextMenuScrXy);
    return {
      x: panePoint.x + rect.left,
      y: panePoint.y + rect.top,
    };
  }, [contextMenuScrXy, renderArea, viewport]);

  const open = contextMenu !== undefined && renderArea !== null;

  return (
    <ContextMenu open={open} onClose={close} anchor={anchor}>
      <SelectionMenuHeader openRoomId={openRoomId} />
      {/* Each action component decides to render or not (no conditionality here) */}
      <ItemActionMenuItems />
      <TargetsToolMenuItems jsonItemId={contextMenu?.jsonItemId} />
    </ContextMenu>
  );
};
