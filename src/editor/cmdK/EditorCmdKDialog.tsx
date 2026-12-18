import { useState } from "preact/hooks";

import { editorStore, store, useEditorAppSelector } from "../../store/store";
import { Border } from "../../ui/Border";
import { Dialog } from "../../ui/Dialog";
import { DialogPortal } from "../../ui/DialogPortal";
import { actionCommandDefinitions } from "../commands/actionCommandDefinitions";
import { commandDefinitions } from "../commands/commandDefinitions";
import {
  type EditorCommand,
  type EditorCommandDefinition,
  resolveCommandDefinition,
} from "../commands/EditorCommand";
import { roomCommandDefinitions } from "../commands/roomCommandDefinitions";
import { runCommand } from "../commands/runCommand";
import { selectCommandIsAvailable } from "../commands/selectCommandIsAvailable";
import {
  cmdKEntryChosen,
  selectCmdKRecentEntryKeys,
} from "../slice/levelEditorSlice";
import { useIsLoggedIn } from "../toolbar/useSupabaseUser";
import { CmdKContents } from "./CmdKContents";

/** lists the commands that can run now, other than opening this menu */
const resolveEntryForEditor = (
  commandDefinition: EditorCommandDefinition,
  /**
   * the user is logged in - known outside the store
   */
  isLoggedIn: boolean,
): EditorCommand | undefined => {
  if (commandDefinition === actionCommandDefinitions.commandPalette) {
    return undefined;
  }
  const state = editorStore.getState();
  const command = resolveCommandDefinition<EditorCommand>(
    commandDefinition,
    state,
  );
  return selectCommandIsAvailable(command, state, isLoggedIn) ? command : (
      undefined
    );
};

export type EditorCmdKDialogProps = {
  onClose: () => void;
};

/**
 * the editor's command palette: search every item and command that can run
 * now, and run the one chosen. The last few chosen are listed first until
 * something is typed
 */
export const EditorCmdKDialog = ({ onClose }: EditorCmdKDialogProps) => {
  const recentEntryKeys = useEditorAppSelector(selectCmdKRecentEntryKeys);
  const isLoggedIn = useIsLoggedIn();
  // the rooms can't change while the palette is open:
  const [commandAndRoomDefinitions] = useState(() => ({
    ...commandDefinitions,
    ...roomCommandDefinitions(editorStore.getState()),
  }));

  return (
    <DialogPortal>
      <Border class="scale-editor" scrim />
      {/* stop window-level shortcuts catching our keypresses that match their shortcuts */}
      <div class="contents no-keyboard-shortcuts">
        <Dialog wide class="scale-editor p-1 bg-metallicBlueHalfbrite">
          <CmdKContents
            commandDefinitions={commandAndRoomDefinitions}
            resolveEntry={(commandDefinition) =>
              resolveEntryForEditor(commandDefinition, isLoggedIn)
            }
            placeholder="Search items, commands and rooms..."
            recentEntryKeys={recentEntryKeys}
            onSelect={(command, entryKey) => {
              store.dispatch(cmdKEntryChosen(entryKey));
              onClose();
              runCommand(command);
            }}
            onClose={onClose}
          />
        </Dialog>
      </div>
    </DialogPortal>
  );
};
