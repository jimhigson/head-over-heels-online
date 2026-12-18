import type { ComponentChildren, VNode } from "preact";

import type { TextureTailwindClass } from "../../sprites/spritesheet/spritesheetData/TextureTailwindClass";
import type { EditorRootState, EditorThunk } from "../../store/store";
import type { ShortcutKeys } from "../../ui/useKeyboardShortcut";
import type { ItemToolItems } from "../RoomEditingArea/interactivity/Tool";
import type { EditorSaveSliceAction } from "../slice/editorSaveSlice";
import type { LevelEditorSliceAction } from "../slice/levelEditorSlice";

/** what running a command dispatches */
export type EditorCommandDispatchable =
  EditorSaveSliceAction | EditorThunk<unknown> | LevelEditorSliceAction;

/** how a command shows in the toolbar and menus, and when it can run */
export type EditorCommandPresentation = {
  /** names the command in menus, and its toolbar button for assistive tech */
  label: string;
  /** other words cmd-k finds the command by, beyond its label */
  synonyms?: string[];
  /** the toolbar button's content */
  icon?: ComponentChildren;
  /** shown before the label in menus */
  menuIcon?: TextureTailwindClass | VNode;
  shortcutKeys?: ShortcutKeys;
  tooltipContent?: ComponentChildren;
  /**
   * shown on hovering the command's entry in cmd-k
   */
  cmdKTip?: ComponentChildren;
  /** for the toolbar button, eg its colour */
  toolbarClass?: string;
  /** shown as the current tool, or as a ticked menu item */
  selectIsActive?: (state: EditorRootState) => boolean;
  /**
   * false greys the command out (context menus leave it out) and its shortcut
   * does nothing
   */
  selectIsAvailable?: (
    state: EditorRootState,
    /**
     * the user is logged in - known outside the store
     */
    isLoggedIn: boolean,
  ) => boolean;
};

/** picks an item tool, to place its items in the editor (or summon them for in-game cheats) */
export type ItemToolCommand = EditorCommandPresentation & {
  type: "itemTool";
  /**
   * itemTool actions describe the items the tool puts down, the same as the tool
   * itself holds, instead of providing an action method. This allows the in-game
   * cheats to inspect and use these actions in the cheats cmd-k menu to summon items.
   */
  items: ItemToolItems;
};

export type ActionCommand = EditorCommandPresentation & {
  type: "action";
  action: () => EditorCommandDispatchable;
};

/** chooses between values, shown as a switch */
export type SettingCommand<TValue extends string> = {
  type: "setting";
  label: string;
  /** in the order the switch cycles them */
  values: readonly TValue[];
  valueLabels?: readonly string[];
  /**
   * undefined when the items it applies to have a mix of values
   */
  value: TValue | undefined;
  action: (value: TValue) => EditorCommandDispatchable;
};

/** a command for the toolbar, menus and keyboard */
export type EditorCommand = ActionCommand | ItemToolCommand;

/** a command, or one that depends on the editor's state */
export type EditorCommandDefinition<
  TCommand extends EditorCommandPresentation = EditorCommand,
> = ((state: EditorRootState) => TCommand) | TCommand;

export const resolveCommandDefinition = <TCommand extends EditorCommand>(
  commandDefinition: EditorCommandDefinition<TCommand>,
  state: EditorRootState,
): TCommand =>
  typeof commandDefinition === "function" ?
    commandDefinition(state)
  : commandDefinition;
