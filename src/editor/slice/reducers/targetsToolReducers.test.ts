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
  editTargetsOfSelectedItems,
  renameRoom,
  roomJsonEdited,
  setSelectedItemsInRoom,
  setTargetOptionsOfTargeters,
  toggleTargetOfTargeters,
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
      config: { initiallyOn: true, modifies: [] },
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
      config: { top: 3, bottom: 0 },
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
    editTargetsOfSelectedItems(),
  );
  expect({
    tool: state1AfterEditTargets.tool,
    selection:
      selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState(
        state1AfterEditTargets,
      ),
  }).toEqual<{ tool: Tool; selection: EditorRoomItemId[] }>({
    tool: { type: "targets", roomId: testRoomId, targeterIds: [switchId] },
    selection: [],
  });
});

test("toggling an item targets it, with its default options", () => {
  const state1AfterToggle = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    editTargetsOfSelectedItems(),
    toggleTargetOfTargeters({ jsonItemId: charles1Id, timestamp: 0 }),
  );
  expect<EditorJsonItemUnion>(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggle).items[
      switchId
    ],
  ).toEqual<EditorJsonItemUnion>({
    type: "switch",
    config: {
      initiallyOn: true,
      modifies: [
        { expectType: "charles", targets: [charles1Id], activates: true },
      ],
    },
    position: { x: 0, y: 0, z: 0 },
  });
});

test("a lift targeted by default keeps both its heights for both settings", () => {
  const state1AfterToggle = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    editTargetsOfSelectedItems(),
    toggleTargetOfTargeters({ jsonItemId: liftId, timestamp: 0 }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggle).items[
      switchId
    ].config,
  ).toEqual({
    initiallyOn: true,
    modifies: [
      {
        expectType: "lift",
        targets: [liftId],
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
        config: { initiallyOn: true, modifies: [] },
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
    editTargetsOfSelectedItems(),
    toggleTargetOfTargeters({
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
    modifies: [{ expectType: "deadlyBlock", targets: ["d"], disables: false }],
  });
});

test("a deadly block targeted by a button, which rests off, is disabled for on", () => {
  const state0WithButtonAndDeadlyBlock = produce(
    editorStateWithOneRoomWithNoItems,
    (draft) => {
      const { items } = draft.campaignInProgress.rooms[testRoomId];
      items["b" as EditorRoomItemId] = {
        type: "button",
        config: { modifies: [] },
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
    editTargetsOfSelectedItems(),
    toggleTargetOfTargeters({
      jsonItemId: "d" as EditorRoomItemId,
      timestamp: 0,
    }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggle).items[
      "b" as EditorRoomItemId
    ].config,
  ).toEqual({
    modifies: [{ expectType: "deadlyBlock", targets: ["d"], disables: true }],
  });
});

test("toggling a targeted item untargets it", () => {
  const state1AfterToggleTwice = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    editTargetsOfSelectedItems(),
    toggleTargetOfTargeters({ jsonItemId: charles1Id, timestamp: 0 }),
    toggleTargetOfTargeters({ jsonItemId: charles1Id, timestamp: 1 }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterToggleTwice)
      .items[switchId].config,
  ).toEqual({ initiallyOn: true, modifies: [] });
});

test("each toggle undoes on its own", () => {
  const state1AfterUndo = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    editTargetsOfSelectedItems(),
    toggleTargetOfTargeters({ jsonItemId: charles1Id, timestamp: 0 }),
    toggleTargetOfTargeters({ jsonItemId: charles2Id, timestamp: 1 }),
    undo(),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterUndo).items[
      switchId
    ].config,
  ).toEqual({
    initiallyOn: true,
    modifies: [
      { expectType: "charles", targets: [charles1Id], activates: true },
    ],
  });
});

test("changing one target's options splits it from the targets sharing them", () => {
  const state1AfterOptions = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    editTargetsOfSelectedItems(),
    toggleTargetOfTargeters({ jsonItemId: charles1Id, timestamp: 0 }),
    toggleTargetOfTargeters({ jsonItemId: charles2Id, timestamp: 1 }),
    setTargetOptionsOfTargeters({
      jsonItemId: charles2Id,
      options: { activates: false },
      timestamp: 2,
    }),
  );
  expect(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterOptions)
      .items[switchId].config,
  ).toEqual({
    initiallyOn: true,
    modifies: [
      { expectType: "charles", targets: [charles1Id], activates: true },
      { expectType: "charles", targets: [charles2Id], activates: false },
    ],
  });
});

test("removing the targeters from the room goes back to the pointer tool", () => {
  const state1InTargetsTool = reduceLevelEditorActions(
    state0WithSwitchSelected,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: switchId, whichEditorGhost: undefined }],
    }),
    editTargetsOfSelectedItems(),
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
    editTargetsOfSelectedItems(),
    renameRoom({
      fromRoomId: testRoomId,
      toRoomId: renamedRoomId,
      timestamp: 0,
    }),
  );
  expect<Tool>(state1AfterRename.tool).toEqual<Tool>({
    type: "targets",
    roomId: renamedRoomId,
    targeterIds: [switchId],
  });
});
