import { useCallback } from "preact/hooks";

import { useAppDispatch } from "../../../store/hooks";
import { useEditorAppSelector } from "../../../store/store";
import { ContextMenu } from "../../../ui/command/ContextMenu";
import { MenuHeader } from "../../../ui/menuBar/MenuHeader";
import type { Xy } from "../../../utils/vectors/vectors";
import {
  closeItemContextMenu,
  selectOpenRoomContextMenu,
} from "../../slice/levelEditorSlice";
import { useOpenRoomPane } from "../useOpenRoomPane";
import { useEditorViewport } from "../viewport/EditorViewportProvider";
import { ItemActionMenuItems } from "./ItemActionMenuItems";
import { TargetsToolMenuItems } from "./TargetsToolMenuItems";
import { useSelectionLabel } from "./useSelectionLabel";

export type ItemContextMenuProps = {
  /** the element the room is rendered into, used to anchor the menu to the cursor */
  renderArea: HTMLDivElement | null;
};

/**
 * Bridges the editor store to the generic `ContextMenu`: opens from the stored
 * open room's `contextMenu`, converts its position to a viewport point, and shows
 * the available actions - for the selection, or for an item the targets tool
 * was right-clicked on. Each action component decides for itself whether it
 * should appear.
 */
export const ItemContextMenu = ({ renderArea }: ItemContextMenuProps) => {
  const dispatch = useAppDispatch();
  const { openRoomId } = useOpenRoomPane();
  const contextMenu = useEditorAppSelector((state) =>
    selectOpenRoomContextMenu(state, openRoomId),
  );
  const viewport = useEditorViewport();
  const selectionLabel = useSelectionLabel(openRoomId);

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
      {contextMenu?.type === "targetsTool" ?
        <TargetsToolMenuItems jsonItemId={contextMenu.jsonItemId} />
      : <>
          {selectionLabel !== undefined && (
            <MenuHeader label={selectionLabel} />
          )}
          <ItemActionMenuItems />
        </>
      }
    </ContextMenu>
  );
};
