import type { EditorRootState } from "../../store/store";
import type { EditorCommand } from "./EditorCommand";

export const selectCommandIsAvailable = (
  command: EditorCommand,
  state: EditorRootState,
  /**
   * the user is logged in - known outside the store
   */
  isLoggedIn: boolean,
): boolean => command.selectIsAvailable?.(state, isLoggedIn) ?? true;
