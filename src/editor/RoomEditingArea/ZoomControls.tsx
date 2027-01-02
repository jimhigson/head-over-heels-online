import { actionCommandDefinitions } from "../commands/actionCommandDefinitions";
import { CommandToolbarButton } from "../commands/CommandToolbarButton";
import { useEditorViewportZoom } from "./viewport/useEditorViewportZoom";

/**
 * zoom in/out in discrete steps, walking a ladder of standard zoom detents. Between
 * them is the current zoom, which fits the room to the pane when clicked
 */
export const ZoomControls = () => {
  const zoom = useEditorViewportZoom();

  // left-padded to 3 chars so the readout doesn't jump width as the digit
  // count changes (1x … 16x):
  const zoomReadout = `${Math.round(zoom)}x`.padStart(3, " ");

  return (
    <div class="flex gap-0 leading-none">
      <CommandToolbarButton small command={actionCommandDefinitions.zoomOut} />
      <CommandToolbarButton
        small
        command={{
          ...actionCommandDefinitions.fitRoomInView,
          icon: (
            <span class="text-single-line whitespace-pre">{zoomReadout}</span>
          ),
        }}
      />
      <CommandToolbarButton small command={actionCommandDefinitions.zoomIn} />
    </div>
  );
};
