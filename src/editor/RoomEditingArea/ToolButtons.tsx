import type { VNode } from "preact";

import { useEditorAppSelector } from "../../store/store";
import { selectToolHandler } from "./interactivity/selectOpenRoomToolHandler";

/**
 * the selected tool's own buttons, for an editable open room
 */
export const ToolButtons = (): null | VNode =>
  useEditorAppSelector(selectToolHandler).toolInlineControls();
