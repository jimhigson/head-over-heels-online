// @vitest-environment happy-dom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, render, screen } from "@testing-library/preact";
import userEvent from "@testing-library/user-event";
import { produce } from "immer";
import { Provider } from "react-redux";
import { afterEach, expect, test, vi } from "vitest";

import { upscaleSlice } from "../../../../store/slices/upscale/upscaleSlice";
import { unitVectors } from "../../../../utils/vectors/unitVectors";
import { originXyz } from "../../../../utils/vectors/vectors";
import type {
  EditorJsonItemUnion,
  EditorRoomItemId,
} from "../../../editorTypes";
import { selectCurrentCommittedRoomJsonFromLevelEditorState } from "../../../slice/levelEditorSelectors";
import {
  levelEditorSlice,
  setSelectedItemsInRoom,
} from "../../../slice/levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "../../../slice/reducers/__test__/storeStates";
import { ItemSettingButtons } from "./ItemSettingButtons";

// there is no server to load the switches' sounds from:
vi.mock("../../../../utils/sound/PlayAudio", () => ({
  PlayAudio: () => null,
}));

afterEach(cleanup);

const items = {
  conveyor: {
    type: "conveyor",
    position: originXyz,
    config: { direction: "left", times: unitVectors.up },
  },
  floor: {
    type: "floor",
    position: originXyz,
    config: {
      floorType: "standable",
      scenery: "blacktooth",
      times: { x: 8, y: 8 },
    },
  },
  lift: {
    type: "lift",
    position: originXyz,
    config: { direction: "up", bottom: 0, top: 4 },
  },
  monkey: {
    type: "monkey",
    position: originXyz,
    config: { direction: "left", locomotion: "patrol-randomly-xy4" },
  },
  platform: {
    type: "movingPlatform",
    position: originXyz,
    config: { direction: "left", locomotion: "back-forth", disabled: true },
  },
  sleepingTurtle: {
    type: "turtle",
    position: originXyz,
    config: { direction: "left", locomotion: "clockwise", disabled: true },
  },
  spring: { type: "spring", position: originXyz, config: {} },
  switch: {
    type: "switch",
    position: originXyz,
    config: { initiallyOn: false, controls: [] },
  },
  teleporter: {
    type: "teleporter",
    position: originXyz,
    config: { toRoom: testRoomId, times: unitVectors.up },
  },
} as const satisfies Record<string, EditorJsonItemUnion>;

type ItemName = keyof typeof items;

/**
 * the buttons for a room with every item, with these selected
 */
const renderItemSettingButtons = (selectedItems: readonly ItemName[]) => {
  const state0WithItems = produce(
    editorStateWithOneRoomWithNoItems,
    (draft) => {
      draft.campaignInProgress.rooms[testRoomId].items = { ...items };
    },
  );
  const state1ItemsSelected = reduceLevelEditorActions(
    state0WithItems,
    setSelectedItemsInRoom({
      selection: selectedItems.map((itemName) => ({
        jsonItemId: itemName as string as EditorRoomItemId,
        whichEditorGhost: undefined,
      })),
    }),
  );
  const store = configureStore({
    reducer: {
      [levelEditorSlice.reducerPath]: levelEditorSlice.reducer,
      [upscaleSlice.reducerPath]: upscaleSlice.reducer,
    },
    preloadedState: { [levelEditorSlice.reducerPath]: state1ItemsSelected },
  });
  render(
    <Provider store={store}>
      <ItemSettingButtons />
    </Provider>,
  );
  return {
    user: userEvent.setup(),
    itemConfig: (itemName: ItemName) =>
      selectCurrentCommittedRoomJsonFromLevelEditorState(
        store.getState().levelEditor,
      ).items[itemName as string as EditorRoomItemId].config,
  };
};

test.for<{ selected: readonly ItemName[]; expectedControls: string[] }>([
  { selected: ["teleporter"], expectedControls: ["Destination…"] },
  { selected: ["switch"], expectedControls: ["Initially on: false"] },
  { selected: ["lift"], expectedControls: ["Direction: ⬆"] },
  {
    selected: ["conveyor"],
    expectedControls: ["Direction: ↖", "Disabled: false"],
  },
  { selected: ["monkey"], expectedControls: ["Disabled: false"] },
  { selected: ["sleepingTurtle"], expectedControls: ["Disabled: true"] },
  // neither of the two values, as they differ:
  {
    selected: ["monkey", "sleepingTurtle"],
    expectedControls: ["Disabled: no value"],
  },
  { selected: ["platform"], expectedControls: ["Disabled: true"] },
  {
    selected: ["floor"],
    expectedControls: ["Make deadly", "Make fallable"],
  },
  { selected: ["spring"], expectedControls: [] },
  // only the settings they have in common:
  {
    selected: ["conveyor", "monkey"],
    expectedControls: ["Disabled: false"],
  },
  { selected: ["conveyor", "lift"], expectedControls: [] },
  { selected: ["teleporter", "floor"], expectedControls: [] },
])(
  "with $selected selected, the buttons are $expectedControls",
  ({ selected, expectedControls }) => {
    renderItemSettingButtons(selected);

    expect(
      [
        ...screen.queryAllByRole("button"),
        ...screen.queryAllByRole("switch"),
      ].map((control) => control.getAttribute("aria-label")),
    ).toEqual(expectedControls);
  },
);

test("monsters of different types are all disabled together", async () => {
  const { user, itemConfig } = renderItemSettingButtons([
    "monkey",
    "sleepingTurtle",
  ]);

  const disabledSwitch = screen.getByRole("switch");
  // from a mix of both, the first click enables them all:
  await user.click(disabledSwitch);
  await user.click(disabledSwitch);

  expect([itemConfig("monkey"), itemConfig("sleepingTurtle")]).toEqual([
    { ...items.monkey.config, disabled: true },
    items.sleepingTurtle.config,
  ]);
});

test("a switch can start on", async () => {
  const { user, itemConfig } = renderItemSettingButtons(["switch"]);

  await user.click(screen.getByRole("switch"));

  expect(itemConfig("switch")).toEqual({
    ...items.switch.config,
    initiallyOn: true,
  });
});

test("a lift can start going down", async () => {
  const { user, itemConfig } = renderItemSettingButtons(["lift"]);

  await user.click(screen.getByRole("switch"));

  expect(itemConfig("lift")).toEqual({
    ...items.lift.config,
    direction: "down",
  });
});
