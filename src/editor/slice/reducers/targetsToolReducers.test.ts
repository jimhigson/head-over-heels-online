import { produce } from "immer";
import { expect, test } from "vitest";

import type {
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
} from "../../editorTypes";
import type { Tool } from "../../RoomEditingArea/interactivity/Tool";
import {
  selectCurrentCommittedRoomJsonFromLevelEditorState,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState,
} from "../levelEditorSelectors";
import {
  changeHowTargetedItemsAreModified,
  renameRoom,
  roomJsonEdited,
  setSelectedItemsInRoom,
  switchToTargetTool,
  toggleItemAsTargeted,
  undo,
} from "../levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

const switchId = "s1" as EditorRoomItemId;
const charles1Id = "c1" as EditorRoomItemId;
const charles2Id = "c2" as EditorRoomItemId;
const liftId = "l1" as EditorRoomItemId;

const state0WithSwitchSelected = produce(
  editorStateWithOneRoomWithNoItems,
  (draft) => {
    const { items } = draft.campaignInProgress.rooms[testRoomId];
    items[switchId] = {
      type: "switch",
      config: { initiallyOn: true, controls: [] },
      position: { x: 0, y: 0, z: 0 },
    };
    items[charles1Id] = {
      type: "charles",
      config: {},
      position: { x: 1, y: 0, z: 0 },
    };
    items[charles2Id] = {
      type: "charles",
      config: {},
      position: { x: 2, y: 0, z: 0 },
    };
    items[liftId] = {
      type: "lift",
      config: { top: 3, bottom: 0, direction: "up" },
      position: { x: 3, y: 0, z: 0 },
    };
  },
);

test("editing targets switches to the targets tool, with nothing selected", () => {
  const state1AfterEditTargets = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    switchToTargetTool(),
  );
  expect({
    tool: state1AfterEditTargets.tool,
    selection:
      selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState(
        state1AfterEditTargets,
      ),
  }).toEqual<{ tool: Tool; selection: EditorRoomItemId[] }>({
    tool: {
      type: "targets",
      roomId: testRoomId,
      controllerItemIds: [switchId],
    },
    selection: [],
  });
});

test("toggling an item targets it, with its default options", () => {
  const state1AfterToggle = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    switchToTargetTool(),
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles1Id,
      timestamp: 0,
    }),
  );
  expect<EditorJsonItemUnion>(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggle).items[
      switchId
    ],
  ).toEqual<EditorJsonItemUnion>({
    type: "switch",
    config: {
      initiallyOn: true,
      controls: [
        { expectType: "charles", itemIds: [charles1Id], disabled: false },
      ],
    },
    position: { x: 0, y: 0, z: 0 },
  });
});

test("a lift targeted by a switch, which rests on, keeps both its heights for both settings and is disabled for off", () => {
  const state1AfterToggle = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    switchToTargetTool(),
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: liftId,
      timestamp: 0,
    }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggle).items[
      switchId
    ].config,
  ).toEqual({
    initiallyOn: true,
    controls: [
      {
        expectType: "lift",
        itemIds: [liftId],
        disabled: false,
        trueState: { top: 3, bottom: 0 },
        falseState: { top: 3, bottom: 0 },
      },
    ],
  });
});

test("a deadly block targeted by a switch, which rests on, is disabled for off", () => {
  const state0WithSwitchAndDeadlyBlock = produce(
    editorStateWithOneRoomWithNoItems,
    (draft) => {
      const { items } = draft.campaignInProgress.rooms[testRoomId];
      items["s" as EditorRoomItemId] = {
        type: "switch",
        config: { initiallyOn: true, controls: [] },
        position: { x: 0, y: 0, z: 0 },
      };
      items["d" as EditorRoomItemId] = {
        type: "deadlyBlock",
        config: { style: "volcano" },
        position: { x: 1, y: 0, z: 0 },
      };
    },
  );
  const state1AfterToggle = reduceLevelEditorActions(
    state0WithSwitchAndDeadlyBlock,
    setSelectedItemsInRoom({
      selection: [
        { jsonItemId: "s" as EditorRoomItemId, whichEditorGhost: undefined },
      ],
    }),
    switchToTargetTool(),
    toggleItemAsTargeted({
      controllers: {
        roomId: testRoomId,
        controllerItemIds: ["s" as EditorRoomItemId],
      },
      jsonItemId: "d" as EditorRoomItemId,
      timestamp: 0,
    }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggle).items[
      "s" as EditorRoomItemId
    ].config,
  ).toEqual({
    initiallyOn: true,
    controls: [{ expectType: "deadlyBlock", itemIds: ["d"], disabled: false }],
  });
});

test("a deadly block targeted by a button, which rests off, is disabled for on", () => {
  const state0WithButtonAndDeadlyBlock = produce(
    editorStateWithOneRoomWithNoItems,
    (draft) => {
      const { items } = draft.campaignInProgress.rooms[testRoomId];
      items["b" as EditorRoomItemId] = {
        type: "button",
        config: { controls: [] },
        position: { x: 0, y: 0, z: 0 },
      };
      items["d" as EditorRoomItemId] = {
        type: "deadlyBlock",
        config: { style: "volcano" },
        position: { x: 1, y: 0, z: 0 },
      };
    },
  );
  const state1AfterToggle = reduceLevelEditorActions(
    state0WithButtonAndDeadlyBlock,
    setSelectedItemsInRoom({
      selection: [
        { jsonItemId: "b" as EditorRoomItemId, whichEditorGhost: undefined },
      ],
    }),
    switchToTargetTool(),
    toggleItemAsTargeted({
      controllers: {
        roomId: testRoomId,
        controllerItemIds: ["b" as EditorRoomItemId],
      },
      jsonItemId: "d" as EditorRoomItemId,
      timestamp: 0,
    }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggle).items[
      "b" as EditorRoomItemId
    ].config,
  ).toEqual({
    controls: [{ expectType: "deadlyBlock", itemIds: ["d"], disabled: true }],
  });
});

test("toggling a targeted item untargets it", () => {
  const state1AfterToggleTwice = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    switchToTargetTool(),
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles1Id,
      timestamp: 0,
    }),
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles1Id,
      timestamp: 1,
    }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggleTwice)
      .items[switchId].config,
  ).toEqual({ initiallyOn: true, controls: [] });
});

test("each toggle undoes on its own", () => {
  const state1AfterUndo = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    switchToTargetTool(),
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles1Id,
      timestamp: 0,
    }),
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles2Id,
      timestamp: 1,
    }),
    undo(),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterUndo).items[
      switchId
    ].config,
  ).toEqual({
    initiallyOn: true,
    controls: [
      { expectType: "charles", itemIds: [charles1Id], disabled: false },
    ],
  });
});

test("changing one target's options splits it from the targets sharing them", () => {
  const state1AfterOptions = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    switchToTargetTool(),
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles1Id,
      timestamp: 0,
    }),
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles2Id,
      timestamp: 1,
    }),
    changeHowTargetedItemsAreModified({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles2Id,
      options: { disabled: true },
      timestamp: 2,
    }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterOptions)
      .items[switchId].config,
  ).toEqual({
    initiallyOn: true,
    controls: [
      { expectType: "charles", itemIds: [charles1Id], disabled: false },
      { expectType: "charles", itemIds: [charles2Id], disabled: true },
    ],
  });
});

test("removing the controllers from the room goes back to the pointer tool", () => {
  const state1InTargetsTool = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    switchToTargetTool(),
  );
  const roomJsonWithoutSwitch = produce(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1InTargetsTool),
    (draft) => {
      delete draft.items[switchId];
    },
  );
  const state2AfterSwitchRemoved = reduceLevelEditorActions(
    state1InTargetsTool,
    roomJsonEdited({ roomJson: roomJsonWithoutSwitch, timestamp: 0 }),
  );
  expect<Tool>(state2AfterSwitchRemoved.tool).toEqual<Tool>({
    type: "pointer",
  });
});

test("renaming the targets tool's room keeps the tool, in the renamed room", () => {
  const renamedRoomId = "renamedRoom" as EditorRoomId;
  const state1AfterRename = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    switchToTargetTool(),
    renameRoom({
      fromRoomId: testRoomId,
      toRoomId: renamedRoomId,
      timestamp: 0,
    }),
  );
  expect<Tool>(state1AfterRename.tool).toEqual<Tool>({
    type: "targets",
    roomId: renamedRoomId,
    controllerItemIds: [switchId],
  });
});

test("changing the options of controllers targeting an item the same keeps what each does to its other targets", () => {
  const state0WithTwoSwitches = produce(
    editorStateWithOneRoomWithNoItems,
    (draft) => {
      const { items } = draft.campaignInProgress.rooms[testRoomId];
      items["a" as EditorRoomItemId] = {
        type: "switch",
        config: {
          initiallyOn: true,
          controls: [
            {
              expectType: "charles",
              itemIds: [charles1Id, charles2Id],
              disabled: false,
            },
          ],
        },
        position: { x: 0, y: 0, z: 0 },
      };
      items["b" as EditorRoomItemId] = {
        type: "switch",
        config: {
          initiallyOn: true,
          controls: [
            { expectType: "charles", itemIds: [charles1Id], disabled: false },
          ],
        },
        position: { x: 1, y: 0, z: 0 },
      };
      items[charles1Id] = {
        type: "charles",
        config: {},
        position: { x: 2, y: 0, z: 0 },
      };
      items[charles2Id] = {
        type: "charles",
        config: {},
        position: { x: 3, y: 0, z: 0 },
      };
    },
  );
  const state1AfterOptions = reduceLevelEditorActions(
    state0WithTwoSwitches,
    changeHowTargetedItemsAreModified({
      controllers: {
        roomId: testRoomId,
        controllerItemIds: ["a" as EditorRoomItemId, "b" as EditorRoomItemId],
      },
      jsonItemId: charles1Id,
      options: { disabled: true },
      timestamp: 0,
    }),
  );
  const { items } =
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterOptions);

  expect(items["a" as EditorRoomItemId].config).toEqual({
    initiallyOn: true,
    controls: [
      { expectType: "charles", itemIds: [charles2Id], disabled: false },
      { expectType: "charles", itemIds: [charles1Id], disabled: true },
    ],
  });
  expect(items["b" as EditorRoomItemId].config).toEqual({
    initiallyOn: true,
    controls: [
      { expectType: "charles", itemIds: [charles1Id], disabled: true },
    ],
  });
});

test("toggling works outside the targets tool", () => {
  const state1AfterToggle = reduceLevelEditorActions(
    state0WithSwitchSelected,
    toggleItemAsTargeted({
      controllers: { roomId: testRoomId, controllerItemIds: [switchId] },
      jsonItemId: charles1Id,
      timestamp: 0,
    }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggle).items[
      switchId
    ].config,
  ).toEqual({
    initiallyOn: true,
    controls: [
      { expectType: "charles", itemIds: [charles1Id], disabled: false },
    ],
  });
});
