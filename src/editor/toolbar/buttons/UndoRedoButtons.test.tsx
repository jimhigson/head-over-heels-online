// @vitest-environment happy-dom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, render, screen, within } from "@testing-library/preact";
import userEvent from "@testing-library/user-event";
import { produce } from "immer";
import nanoEqual from "nano-equal";
import { Provider } from "react-redux";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { upscaleSlice } from "../../../store/slices/upscale/upscaleSlice";
import type { EditorRootState } from "../../../store/store";
import type { PopoverPanelProps } from "../../../ui/PopoverPanel";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { originXyz } from "../../../utils/vectors/vectors";
import type {
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
} from "../../editorTypes";
import {
  selectCurrentCommittedRoomJsonFromLevelEditorState,
  selectCurrentEditingRoomJsonWithPreviews,
} from "../../slice/levelEditorSelectors";
import {
  changeRoomColour,
  changeRoomScenery,
  changeToRoom,
  clearRoom,
  commitPendingNudge,
  deleteSelected,
  levelEditorSlice,
  type LevelEditorState,
  moveItemsToRoom,
  nudgeSelectedItems,
  renameRoom,
  roomJsonEdited,
  setSelectedItemsInRoom,
  undo,
} from "../../slice/levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  type ReducibleAction,
  testRoomId,
} from "../../slice/reducers/__test__/storeStates";
import type { SelectionEntry } from "../../slice/SelectionEntry";
import { UndoRedoButtons } from "./UndoRedoButtons";

// happy-dom has no popovers, so the menus open from a button of their own:
vi.mock("../../../ui/PopoverPanel", () => ({
  PopoverPanel: ({ open, onOpenChange, children }: PopoverPanelProps) => (
    <div role="group" aria-label="menu">
      <button type="button" onClick={() => onOpenChange(!open)}>
        open menu
      </button>
      {children}
    </div>
  ),
}));

const now = new Date("2026-01-01").getTime();
const minutesAgo = (minutes: number) => now - minutes * 60_000;

beforeEach(() => {
  // only the date, so user events' own timers still run:
  vi.useFakeTimers({ now, toFake: ["Date"] });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const otherRoomId = "otherRoom" as EditorRoomId;

const id = (itemId: string) => itemId as EditorRoomItemId;

const select = (...selection: SelectionEntry[]) =>
  setSelectedItemsInRoom({ selection });

const monkeyAt = (x: number): EditorJsonItemUnion => ({
  type: "monkey",
  position: { x, y: 1, z: 0 },
  config: {
    disabled: true,
    direction: "towards",
    locomotion: "patrol-randomly-xy4",
  },
});

const stateWithTwoRooms: LevelEditorState = produce(
  editorStateWithOneRoomWithNoItems,
  (draft) => {
    const { rooms } = draft.campaignInProgress;
    rooms[otherRoomId] = { ...rooms[testRoomId] };
    rooms[testRoomId].items = {
      [id("floor")]: {
        type: "floor",
        position: originXyz,
        config: {
          floorType: "standable",
          scenery: "blacktooth",
          times: { x: 8, y: 8 },
        },
      },
      [id("monkey1")]: monkeyAt(1),
      [id("monkey2")]: monkeyAt(3),
      [id("lift")]: {
        type: "lift",
        position: { x: 5, y: 1, z: 0 },
        config: { direction: "up", bottom: 0, top: 4 },
      },
    };
  },
);
const testRoomJson =
  selectCurrentCommittedRoomJsonFromLevelEditorState(stateWithTwoRooms);

const moveMonkey1ToOtherRoom = moveItemsToRoom({
  fromRoomId: testRoomId,
  itemIds: [id("monkey1")],
  toRoomId: otherRoomId,
  toSubRoomId: "*",
  blockPositionDelta: originXyz,
  timestamp: minutesAgo(5),
});

/**
 * the undo and redo buttons, for a store in this state
 */
const renderUndoRedoButtons = (levelEditorState: LevelEditorState) => {
  const store = configureStore({
    reducer: {
      [levelEditorSlice.reducerPath]: levelEditorSlice.reducer,
      [upscaleSlice.reducerPath]: upscaleSlice.reducer,
    },
    preloadedState: { [levelEditorSlice.reducerPath]: levelEditorState },
  });
  render(
    <Provider store={store}>
      <UndoRedoButtons />
    </Provider>,
  );
  const [undoMenu, redoMenu] = screen.queryAllByRole("group", {
    name: "menu",
  });
  return { user: userEvent.setup(), store, undoMenu, redoMenu };
};

/**
 * open one of the menus, returning its entries
 */
const openMenu = async (
  user: ReturnType<typeof userEvent.setup>,
  menu: HTMLElement,
) => {
  await user.click(within(menu).getByRole("button", { name: "open menu" }));
  const [, ...entryButtons] = within(menu).getAllByRole("button");
  return entryButtons;
};

test.for<{ actions: ReducibleAction[]; label: string }>([
  {
    actions: [
      changeRoomColour({
        colour: { hue: "white" },
        timestamp: minutesAgo(5),
      }),
    ],
    label: "Change room colour",
  },
  {
    actions: [
      changeRoomScenery({ sceneryName: "jail", timestamp: minutesAgo(5) }),
    ],
    label: "Change scenery to jail",
  },
  {
    actions: [clearRoom({ timestamp: minutesAgo(5) })],
    label: "Clear room",
  },
  {
    actions: [
      roomJsonEdited({
        roomJson: {
          ...testRoomJson,
          items: { ...testRoomJson.items, [id("monkey1")]: monkeyAt(2) },
        },
        timestamp: minutesAgo(5),
      }),
    ],
    label: "Edit monkey 'monkey1'",
  },
  {
    actions: [
      roomJsonEdited({
        roomJson: { ...testRoomJson, planet: "market" },
        timestamp: minutesAgo(5),
      }),
    ],
    label: "Edit room planet",
  },
  {
    actions: [
      roomJsonEdited({
        roomJson: { ...testRoomJson, planet: "market", items: {} },
        timestamp: minutesAgo(5),
      }),
    ],
    label: "Edit room JSON",
  },
  {
    actions: [
      roomJsonEdited({
        roomJson: {
          ...testRoomJson,
          items: { ...testRoomJson.items, [id("monkey3")]: monkeyAt(6) },
        },
        description: { kind: "pasteItems" },
        timestamp: minutesAgo(5),
      }),
    ],
    label: "Paste items",
  },
  {
    actions: [
      select({ jsonItemId: id("monkey1"), whichEditorGhost: undefined }),
      deleteSelected({ timestamp: minutesAgo(5) }),
    ],
    label: "Delete monkey 'monkey1'",
  },
  {
    actions: [
      select(
        { jsonItemId: id("monkey1"), whichEditorGhost: undefined },
        { jsonItemId: id("monkey2"), whichEditorGhost: undefined },
      ),
      deleteSelected({ timestamp: minutesAgo(5) }),
    ],
    label: "Delete 2 monkeys",
  },
  {
    actions: [
      select(
        { jsonItemId: id("monkey1"), whichEditorGhost: undefined },
        { jsonItemId: id("lift"), whichEditorGhost: undefined },
      ),
      deleteSelected({ timestamp: minutesAgo(5) }),
    ],
    label: "Delete 2 items",
  },
  {
    actions: [
      select({ jsonItemId: id("lift"), whichEditorGhost: "liftTop" }),
      nudgeSelectedItems({
        positionDelta: unitVectors.down,
        timesDelta: originXyz,
        timestamp: minutesAgo(5),
      }),
      commitPendingNudge(),
    ],
    label: "⬇ Move lift 'lift' top",
  },
  {
    actions: [
      renameRoom({
        fromRoomId: testRoomId,
        toRoomId: "renamed" as EditorRoomId,
        timestamp: minutesAgo(5),
      }),
    ],
    label: "Rename 'testRoomId' to 'renamed'",
  },
  {
    actions: [moveMonkey1ToOtherRoom],
    label: "Move monkey 'monkey1' from 'testRoomId'",
  },
  {
    actions: [moveMonkey1ToOtherRoom, changeToRoom(testRoomId)],
    label: "Move monkey 'monkey1' to 'otherRoom'",
  },
  {
    actions: [
      moveMonkey1ToOtherRoom,
      changeToRoom(testRoomId),
      changeRoomColour({ colour: { hue: "white" }, timestamp: 0 }),
      changeToRoom(otherRoomId),
    ],
    label:
      "Move monkey 'monkey1' from 'testRoomId' (changed since: undo it there)",
  },
])("the undo menu lists an edit as “$label”", async ({ actions, label }) => {
  const { user, undoMenu } = renderUndoRedoButtons(
    reduceLevelEditorActions(stateWithTwoRooms, ...actions),
  );

  const undoEntries = await openMenu(user, undoMenu);

  expect(undoEntries.map(({ textContent }) => textContent)).toEqual([
    `${label}5 minutes ago`,
  ]);
});

// two steps to undo, and two to redo:
const state0 = stateWithTwoRooms;
const state1ColourChanged = reduceLevelEditorActions(
  state0,
  changeRoomColour({ colour: { hue: "white" }, timestamp: minutesAgo(4) }),
);
const state2MonkeyDeleted = reduceLevelEditorActions(
  state1ColourChanged,
  select({ jsonItemId: id("monkey1"), whichEditorGhost: undefined }),
  deleteSelected({ timestamp: minutesAgo(3) }),
);
const state3SceneryChanged = reduceLevelEditorActions(
  state2MonkeyDeleted,
  changeRoomScenery({ sceneryName: "jail", timestamp: minutesAgo(2) }),
);
const state4Cleared = reduceLevelEditorActions(
  state3SceneryChanged,
  clearRoom({ timestamp: minutesAgo(1) }),
);
const state5TwoUndone = reduceLevelEditorActions(
  state4Cleared,
  undo({ steps: 2 }),
);

const undoLabels = [
  "Delete monkey 'monkey1'3 minutes ago",
  "Change room colour4 minutes ago",
];
const redoLabels = [
  "Change scenery to jail2 minutes ago",
  "Clear room1 minute ago",
];

test.for([
  { name: "as edited", levelEditorState: state5TwoUndone },
  {
    name: "stored as json and read back",
    levelEditorState: JSON.parse(
      JSON.stringify(state5TwoUndone),
    ) as LevelEditorState,
  },
])(
  "the menus list a history $name with the next to undo or redo first",
  async ({ levelEditorState }) => {
    const { user, undoMenu, redoMenu } =
      renderUndoRedoButtons(levelEditorState);

    const undoEntries = await openMenu(user, undoMenu);
    const redoEntries = await openMenu(user, redoMenu);

    expect({
      undo: undoEntries.map(({ textContent }) => textContent),
      redo: redoEntries.map(({ textContent }) => textContent),
    }).toEqual({ undo: undoLabels, redo: redoLabels });
  },
);

test.for([
  { menu: "undoMenu", entryIndex: 0, stateLedTo: state1ColourChanged },
  { menu: "undoMenu", entryIndex: 1, stateLedTo: state0 },
  { menu: "redoMenu", entryIndex: 0, stateLedTo: state3SceneryChanged },
  { menu: "redoMenu", entryIndex: 1, stateLedTo: state4Cleared },
] as const)(
  "entry $entryIndex of the $menu previews the room while hovered, and steps to it when clicked",
  async ({ menu, entryIndex, stateLedTo }) => {
    const { user, store, ...menus } = renderUndoRedoButtons(state5TwoUndone);
    const entryButton = (await openMenu(user, menus[menu]))[entryIndex];
    const roomLedTo =
      selectCurrentCommittedRoomJsonFromLevelEditorState(stateLedTo);
    const roomShown = () =>
      selectCurrentEditingRoomJsonWithPreviews(
        store.getState() as EditorRootState,
      );
    const isShowingRoomLedTo = () => nanoEqual(roomShown(), roomLedTo);

    await user.hover(entryButton);
    const whileHovered = isShowingRoomLedTo();
    await user.unhover(entryButton);
    const afterHovering = isShowingRoomLedTo();
    await user.click(entryButton);
    // clicking hovers it too, so leave it to see the room without a preview:
    await user.unhover(entryButton);
    const afterClicking = isShowingRoomLedTo();

    expect({ whileHovered, afterHovering, afterClicking }).toEqual({
      whileHovered: true,
      afterHovering: false,
      afterClicking: true,
    });
  },
);

test("with no history, both buttons are disabled and have no menu", () => {
  const { undoMenu, redoMenu } = renderUndoRedoButtons(state0);

  expect({
    isUndoDisabled: screen.getByRole<HTMLButtonElement>("button", {
      name: "Undo",
    }).disabled,
    isRedoDisabled: screen.getByRole<HTMLButtonElement>("button", {
      name: "Redo",
    }).disabled,
    undoMenu,
    redoMenu,
  }).toEqual({
    isUndoDisabled: true,
    isRedoDisabled: true,
    undoMenu: undefined,
    redoMenu: undefined,
  });
});
