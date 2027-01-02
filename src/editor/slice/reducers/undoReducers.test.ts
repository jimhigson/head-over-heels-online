import { produce } from "immer";
import nanoEqual from "nano-equal";
import { expect, test } from "vitest";

import { createNewRoom } from "../../../model/inPlaceMutators/createNewRoom";
import { iterateRoomJsonItemsWithIds } from "../../../model/RoomJsonItemIterators";
import type { EditorRootState } from "../../../store/store";
import { keys } from "../../../utils/entries";
import { first } from "../../../utils/iterators/first";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { originXyz } from "../../../utils/vectors/vectors";
import type {
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../../editorTypes";
import { dropItemsOnRoomThunk } from "../dropItemsOnRoomThunk";
import {
  selectCurrentCommittedRoomJsonFromLevelEditorState,
  selectCurrentEditingRoomJsonWithPreviews,
  selectRoomJsonWithPreviews,
} from "../levelEditorSelectors";
import {
  addRoom,
  applyItemTool,
  campaignJsonAutoFixed,
  changeRoomColour,
  changeRoomScenery,
  changeToRoom,
  clearRoom,
  coalesceSelectedItems,
  coalesceSelectedRooms,
  commitPendingNudge,
  deleteSelected,
  explodeSelectedItems,
  flipSelectedSwitchItemsInitiallyOn,
  insertRoom,
  type LevelEditorState,
  makeHoleInSelectedFloor,
  nudgeSelectedItems,
  redo,
  removeRoom,
  renameRoom,
  roomJsonEdited,
  rotateSelectedItems,
  setAutoCoalesce,
  setRoomAboveOrBelow,
  setSelectedBlocksDeadly,
  setSelectedDoorsToGameEnd,
  setSelectedFloorsScenery,
  setSelectedFloorsType,
  setSelectedItemsConfigField,
  setSelectedItemsDirection,
  setSelectedItemsInRoom,
  setSelectedItemsMirrorOrientation,
  setSelectedItemsSubtype,
  setSelectedTeleportersDestination,
  setTool,
  snapSelectedItemsToGrid,
  toggleItemAsTargeted,
  toggleRoomInSelection,
  undo,
  undoHovered,
} from "../levelEditorSlice";
import {
  doorItemToolWithAutoAddRooms,
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  type ReducibleAction,
  testRoomId,
} from "./__test__/storeStates";

const roomB = "roomB" as EditorRoomId;
const roomC = "roomC" as EditorRoomId;

const id = (itemId: string) => itemId as EditorRoomItemId;

const select = (...itemIds: string[]) =>
  setSelectedItemsInRoom({
    selection: itemIds.map((itemId) => ({
      jsonItemId: id(itemId),
      whichEditorGhost: undefined,
    })),
  });

/**
 * a room with walls and a floor, and these items in it
 */
const roomWithItems = (items: EditorRoomJson["items"]): EditorRoomJson => {
  const room = createNewRoom<EditorRoomId, EditorRoomItemId>(
    { x: 8, y: 8 },
    { hue: "cyan", shade: "basic" },
    "blacktooth",
    [{ x: 0, y: 0 }],
  );
  return { ...room, items: { ...room.items, ...items } };
};

/**
 * the test room, roomB beyond the door in its away side, and roomC apart from
 * both
 */
const stateWithThreeRooms: LevelEditorState = produce(
  reduceLevelEditorActions(
    produce(editorStateWithOneRoomWithNoItems, (draft) => {
      draft.campaignInProgress.rooms = {
        [testRoomId]: roomWithItems({
          block: {
            type: "block",
            position: { x: 1, y: 1, z: 0 },
            config: { style: "organic" },
          },
          besideBlock: {
            type: "block",
            position: { x: 2, y: 1, z: 0 },
            config: { style: "organic" },
          },
          wideBlock: {
            type: "block",
            position: { x: 1, y: 3, z: 0 },
            config: { style: "artificial", times: { x: 3 } },
          },
          offGridBlock: {
            type: "block",
            position: { x: 5.5, y: 5, z: 0 },
            config: { style: "book" },
          },
          conveyor: {
            type: "conveyor",
            position: { x: 5, y: 1, z: 0 },
            config: { direction: "left" },
          },
          mirror: {
            type: "mirror",
            position: { x: 6, y: 3, z: 0 },
            config: { orientation: "awayLeft" },
          },
          switch: {
            type: "switch",
            position: { x: 1, y: 6, z: 0 },
            config: { initiallyOn: false, controls: [] },
          },
          // leads to its own room:
          teleporter: {
            type: "teleporter",
            position: { x: 3, y: 6, z: 0 },
            config: { toRoom: testRoomId },
          },
        } as EditorRoomJson["items"]),
        [roomC]: roomWithItems({}),
      };
      draft.autoCoalesce = false;
    }),
    insertRoom({ direction: "away" }),
    (dispatch, getState) =>
      dispatch(
        renameRoom({
          fromRoomId: getState().levelEditor.selectedRoomIds[0],
          toRoomId: roomB,
          timestamp: 0,
        }),
      ),
    changeToRoom(testRoomId),
  ),
  (draft) => {
    draft.history = {};
    // new rooms are otherwise given a random colour:
    draft.campaignInProgress.rooms[roomB].color = {
      hue: "cyan",
      shade: "basic",
    };
  },
);

const firstItemIdOfType = (roomJson: EditorRoomJson, type: "door" | "floor") =>
  first(iterateRoomJsonItemsWithIds(roomJson.items, type))![0];

const testRoomJson =
  selectCurrentCommittedRoomJsonFromLevelEditorState(stateWithThreeRooms);
const testRoomFloorId = firstItemIdOfType(testRoomJson, "floor");
const testRoomDoorId = firstItemIdOfType(testRoomJson, "door");

test.for<{ name: string; actions: ReducibleAction[] }>([
  {
    name: "changing the room's colour",
    actions: [changeRoomColour({ colour: { hue: "white" }, timestamp: 0 })],
  },
  {
    name: "changing the room's colour to the one it already is",
    actions: [changeRoomColour({ colour: { hue: "cyan" }, timestamp: 0 })],
  },
  {
    name: "changing the room's scenery",
    actions: [changeRoomScenery({ sceneryName: "jail", timestamp: 0 })],
  },
  { name: "clearing the room", actions: [clearRoom({ timestamp: 0 })] },
  {
    name: "editing the room's json",
    actions: [
      roomJsonEdited({
        roomJson: { ...testRoomJson, planet: "market", items: {} },
        timestamp: 0,
      }),
    ],
  },
  {
    name: "deleting items",
    actions: [select("block", "switch"), deleteSelected({ timestamp: 0 })],
  },
  {
    name: "deleting a door",
    actions: [select(testRoomDoorId), deleteSelected({ timestamp: 0 })],
  },
  {
    name: "cutting a hole in the floor",
    actions: [
      select(testRoomFloorId),
      makeHoleInSelectedFloor({ timestamp: 0 }),
    ],
  },
  {
    name: "adding an item",
    actions: [
      setTool({
        type: "item",
        items: [{ type: "block", config: { style: "organic" } }],
      }),
      applyItemTool({
        roomId: testRoomId,
        blockPosition: { x: 6, y: 6, z: 0 },
        pointedAtItemJson: testRoomJson.items[testRoomFloorId],
        preview: false,
        timestamp: 0,
      }),
    ],
  },
  {
    name: "adding a door",
    actions: [
      setTool(doorItemToolWithAutoAddRooms),
      applyItemTool({
        roomId: testRoomId,
        blockPosition: { x: 8, y: 2, z: 0 },
        pointedAtItemJson: Object.values(testRoomJson.items).find(
          ({ type, config }) =>
            type === "wall" &&
            "direction" in config &&
            config.direction === "left",
        )!,
        preview: false,
        timestamp: 0,
      }),
    ],
  },
  {
    name: "coalescing items",
    actions: [
      select("block", "besideBlock"),
      coalesceSelectedItems({ timestamp: 0 }),
    ],
  },
  {
    name: "exploding an item",
    actions: [select("wideBlock"), explodeSelectedItems({ timestamp: 0 })],
  },
  {
    name: "making blocks deadly",
    actions: [
      select("block", "wideBlock"),
      setSelectedBlocksDeadly({ makeDeadly: true, timestamp: 0 }),
    ],
  },
  {
    name: "changing blocks' style",
    actions: [
      select("block"),
      setSelectedItemsSubtype({
        itemType: "block",
        subtype: "book",
        timestamp: 0,
      }),
    ],
  },
  {
    name: "setting a config field",
    actions: [
      select("block"),
      setSelectedItemsConfigField({
        field: "disappearing",
        value: true,
        timestamp: 0,
      }),
    ],
  },
  {
    name: "changing a direction",
    actions: [
      select("conveyor"),
      setSelectedItemsDirection({ direction: "away", timestamp: 0 }),
    ],
  },
  {
    name: "rotating an item",
    actions: [
      select("conveyor"),
      rotateSelectedItems({ sense: "clockwise", timestamp: 0 }),
    ],
  },
  {
    name: "changing a floor's type",
    actions: [
      select(testRoomFloorId),
      setSelectedFloorsType({ floorType: "deadly", timestamp: 0 }),
    ],
  },
  {
    name: "changing a floor's scenery",
    actions: [
      select(testRoomFloorId),
      setSelectedFloorsScenery({ scenery: "egyptus", timestamp: 0 }),
    ],
  },
  {
    name: "turning a mirror",
    actions: [
      select("mirror"),
      setSelectedItemsMirrorOrientation({
        orientation: "awayRight",
        timestamp: 0,
      }),
    ],
  },
  {
    name: "snapping to the grid",
    actions: [
      select("offGridBlock"),
      snapSelectedItemsToGrid({ gridResolution: 1, timestamp: 0 }),
    ],
  },
  {
    name: "flipping a switch",
    actions: [
      select("switch"),
      flipSelectedSwitchItemsInitiallyOn({ timestamp: 0 }),
    ],
  },
  {
    name: "changing where a teleporter goes",
    actions: [
      select("teleporter"),
      setSelectedTeleportersDestination({
        toRoom: roomC,
        toItemId: undefined,
        timestamp: 0,
      }),
    ],
  },
  {
    name: "making a door end the game",
    actions: [
      select(testRoomDoorId),
      setSelectedDoorsToGameEnd({ timestamp: 0 }),
    ],
  },
  {
    name: "targeting an item with a switch",
    actions: [
      toggleItemAsTargeted({
        controllers: {
          roomId: testRoomId,
          controllerItemIds: [id("switch")],
        },
        jsonItemId: id("conveyor"),
        timestamp: 0,
      }),
    ],
  },
  {
    name: "nudging an item, before the nudge is committed",
    actions: [
      select("mirror"),
      nudgeSelectedItems({
        positionDelta: unitVectors.up,
        timesDelta: originXyz,
        timestamp: 0,
      }),
    ],
  },
  {
    name: "moving items to another room",
    actions: [
      dropItemsOnRoomThunk({
        fromRoomId: testRoomId,
        fromSubRoomId: "*",
        itemIds: [id("block"), id("teleporter")],
        toRoomId: roomC,
        toSubRoomId: "*",
      }),
    ],
  },
  {
    name: "renaming the room",
    actions: [
      renameRoom({
        fromRoomId: testRoomId,
        toRoomId: "renamed" as EditorRoomId,
        timestamp: 0,
      }),
    ],
  },
])(
  "$name can be undone to get the rooms as they were, then redone to get them as edited",
  ({ actions }) => {
    const state0 = stateWithThreeRooms;
    const state1Edited = reduceLevelEditorActions(state0, ...actions);
    const state2Undone = reduceLevelEditorActions(state1Edited, undo());
    const state3Redone = reduceLevelEditorActions(state2Undone, redo());

    const rooms0 = state0.campaignInProgress.rooms;
    expect({
      // any room the edit added stays:
      undone: keys(rooms0).every((roomId) =>
        nanoEqual(
          state2Undone.campaignInProgress.rooms[roomId],
          rooms0[roomId],
        ),
      ),
      redone: nanoEqual(
        state3Redone.campaignInProgress.rooms,
        // as if any nudge had been left long enough to be committed:
        reduceLevelEditorActions(state1Edited, commitPendingNudge())
          .campaignInProgress.rooms,
      ),
    }).toEqual({ undone: true, redone: true });
  },
);

test.for<{ name: string; actions: ReducibleAction[] }>([
  {
    name: "a room it links to is renamed",
    actions: [
      renameRoom({
        fromRoomId: testRoomId,
        toRoomId: "renamed" as EditorRoomId,
        timestamp: 0,
      }),
    ],
  },
  {
    name: "a room it links to is deleted",
    actions: [removeRoom({ roomId: testRoomId })],
  },
  {
    name: "it is selected with the cursor room as that changes colour",
    actions: [
      toggleRoomInSelection({ roomId: roomB, subRoomId: "*" }),
      toggleRoomInSelection({ roomId: roomC, subRoomId: "*" }),
      changeRoomColour({ colour: { shade: "dimmed" }, timestamp: 0 }),
    ],
  },
  {
    name: "it is selected with the cursor room as that changes scenery",
    actions: [
      toggleRoomInSelection({ roomId: roomB, subRoomId: "*" }),
      toggleRoomInSelection({ roomId: roomC, subRoomId: "*" }),
      changeRoomScenery({ sceneryName: "egyptus", timestamp: 0 }),
    ],
  },
  {
    name: "another room's json is edited to have a non-contiguous relationship with it",
    actions: [
      roomJsonEdited({
        roomJson: {
          ...testRoomJson,
          meta: {
            subRooms: {
              "*": {
                nonContiguousRelationship: {
                  with: { room: roomB },
                  gridOffset: { x: 5, y: 0, z: 0 },
                },
              },
            },
          },
        },
        timestamp: 0,
      }),
    ],
  },
  {
    name: "a room is inserted between it and another",
    actions: [insertRoom({ direction: "away" })],
  },
  {
    name: "it is put above another room",
    actions: [
      setRoomAboveOrBelow({ direction: "up", roomId: roomB, createNew: false }),
    ],
  },
  {
    name: "another room is coalesced into it",
    actions: [
      // the last selected is the cursor room, which the others merge into:
      toggleRoomInSelection({ roomId: roomB, subRoomId: "*" }),
      coalesceSelectedRooms(),
    ],
  },
  {
    name: "an auto-fix rewrites the campaign",
    actions: [
      (dispatch, getState) => {
        const { campaignInProgress } = getState().levelEditor;
        dispatch(
          campaignJsonAutoFixed({
            campaign: produce(structuredClone(campaignInProgress), (draft) => {
              const roomJson = draft.rooms[roomB] as EditorRoomJson;
              delete roomJson.items[firstItemIdOfType(roomJson, "door")];
            }),
          }),
        );
      },
    ],
  },
])(
  "a room's history still leads to the same rooms after $name",
  ({ actions }) => {
    // roomB has a step to undo and a step to redo:
    const state0 = reduceLevelEditorActions(
      stateWithThreeRooms,
      changeToRoom(roomB),
      changeRoomColour({ colour: { hue: "white" }, timestamp: 0 }),
      select(
        firstItemIdOfType(
          stateWithThreeRooms.campaignInProgress.rooms[roomB] as EditorRoomJson,
          "floor",
        ),
      ),
      setSelectedFloorsType({ floorType: "deadly", timestamp: 0 }),
      undo(),
      changeToRoom(testRoomId),
    );
    const state1Changed = reduceLevelEditorActions(state0, ...actions);

    const roomBJson = (
      levelEditorState: LevelEditorState,
      ...laterActions: ReducibleAction[]
    ) =>
      reduceLevelEditorActions(
        levelEditorState,
        changeToRoom(roomB),
        ...laterActions,
      ).campaignInProgress.rooms[roomB];

    expect({
      isChanged: !nanoEqual(roomBJson(state1Changed), roomBJson(state0)),
      undone: nanoEqual(
        roomBJson(state1Changed, undo()),
        roomBJson(state0, undo()),
      ),
      redone: nanoEqual(
        roomBJson(state1Changed, redo()),
        roomBJson(state0, redo()),
      ),
      undoneAndRedone: nanoEqual(
        roomBJson(state1Changed, undo(), redo()),
        roomBJson(state1Changed),
      ),
      redoneAndUndone: nanoEqual(
        roomBJson(state1Changed, redo(), undo()),
        roomBJson(state1Changed),
      ),
    }).toEqual({
      isChanged: true,
      undone: true,
      redone: true,
      undoneAndRedone: true,
      redoneAndUndone: true,
    });
  },
);

test("undoing nudges that were pending as a room was inserted leaves the door to it", () => {
  const state0 = stateWithThreeRooms;
  const state1RoomInserted = reduceLevelEditorActions(
    state0,
    insertRoom({ direction: "left" }),
  );
  const state1RoomInsertedDuringNudge = reduceLevelEditorActions(
    state0,
    select("mirror"),
    nudgeSelectedItems({
      positionDelta: unitVectors.up,
      timesDelta: originXyz,
      timestamp: 0,
    }),
    insertRoom({ direction: "left" }),
  );

  const state2NudgeUndone = reduceLevelEditorActions(
    state1RoomInsertedDuringNudge,
    changeToRoom(testRoomId),
    undo(),
  );

  expect(state2NudgeUndone.campaignInProgress.rooms[testRoomId]).toStrictEqual(
    state1RoomInserted.campaignInProgress.rooms[testRoomId],
  );
});

test("a room given the id of one an auto-fix removed doesn't get its history", () => {
  const state0 = reduceLevelEditorActions(
    stateWithThreeRooms,
    // takes the first free id:
    addRoom({}),
    changeRoomColour({ colour: { hue: "white" }, timestamp: 0 }),
  );
  const [addedRoomId] = state0.selectedRoomIds;
  const state1RoomRemoved = reduceLevelEditorActions(
    state0,
    campaignJsonAutoFixed({
      campaign: produce(state0.campaignInProgress, (draft) => {
        delete draft.rooms[addedRoomId];
      }),
    }),
  );
  const state2AnotherRoomAdded = reduceLevelEditorActions(
    state1RoomRemoved,
    addRoom({}),
  );

  expect({
    hadHistory: addedRoomId in state0.history,
    isSameId: addedRoomId in state2AnotherRoomAdded.campaignInProgress.rooms,
    hasHistory: addedRoomId in state2AnotherRoomAdded.history,
  }).toEqual({ hadHistory: true, isSameId: true, hasHistory: false });
});

test("editing a room after undoing leaves nothing to redo", () => {
  const state0 = stateWithThreeRooms;
  const state1Undone = reduceLevelEditorActions(
    state0,
    changeRoomColour({ colour: { hue: "white" }, timestamp: 0 }),
    undo(),
  );
  const state2EditedAgain = reduceLevelEditorActions(
    state1Undone,
    changeRoomColour({ colour: { hue: "green" }, timestamp: 0 }),
  );

  expect(state2EditedAgain.history[testRoomId].redo).toEqual([]);
});

test("undoing and redoing an edit to an item leaves the other items the same objects", () => {
  const state0 = stateWithThreeRooms;
  const state1 = reduceLevelEditorActions(
    state0,
    select("block"),
    setSelectedBlocksDeadly({ makeDeadly: true, timestamp: 0 }),
  );
  const state2Undone = reduceLevelEditorActions(state1, undo());
  const state3Redone = reduceLevelEditorActions(state2Undone, redo());

  const items0 = testRoomJson.items;
  for (const state of [state2Undone, state3Redone]) {
    const { items } = selectCurrentCommittedRoomJsonFromLevelEditorState(state);
    expect(
      keys(items0).filter((itemId) => items[itemId] !== items0[itemId]),
    ).toEqual([id("block")]);
  }
});

test("undoing and redoing leave the campaign's locator and other rooms the same objects", () => {
  const state0 = stateWithThreeRooms;
  const state1Undone = reduceLevelEditorActions(
    state0,
    changeRoomColour({ colour: { hue: "white" }, timestamp: 0 }),
    undo(),
  );
  const state2Redone = reduceLevelEditorActions(state1Undone, redo());

  for (const { campaignInProgress } of [state1Undone, state2Redone]) {
    expect(campaignInProgress.locator).toBe(state0.campaignInProgress.locator);
    expect(campaignInProgress.meta).toBe(state0.campaignInProgress.meta);
    expect(campaignInProgress.rooms[roomB]).toBe(
      state0.campaignInProgress.rooms[roomB],
    );
  }
});

test("a history stored as json and read back still undoes and redoes", () => {
  const state0 = stateWithThreeRooms;
  const state1 = reduceLevelEditorActions(
    state0,
    changeRoomColour({ colour: { hue: "white" }, timestamp: 0 }),
  );
  const state2 = reduceLevelEditorActions(
    state1,
    select("block"),
    deleteSelected({ timestamp: 0 }),
  );
  const state3Reloaded: LevelEditorState = JSON.parse(
    JSON.stringify(reduceLevelEditorActions(state2, undo())),
  );

  expect({
    undone: nanoEqual(
      reduceLevelEditorActions(state3Reloaded, undo()).campaignInProgress.rooms,
      state0.campaignInProgress.rooms,
    ),
    redone: nanoEqual(
      reduceLevelEditorActions(state3Reloaded, redo()).campaignInProgress.rooms,
      state2.campaignInProgress.rooms,
    ),
  }).toEqual({ undone: true, redone: true });
});

// two steps to undo, and two to redo:
const stateWithHistoryBothWays = reduceLevelEditorActions(
  stateWithThreeRooms,
  changeRoomColour({ colour: { hue: "white" }, timestamp: 0 }),
  select("block"),
  deleteSelected({ timestamp: 0 }),
  // adds the deleted block back, for the last step to change:
  roomJsonEdited({ roomJson: testRoomJson, timestamp: 0 }),
  select("block"),
  setSelectedBlocksDeadly({ makeDeadly: true, timestamp: 0 }),
  undo({ steps: 2 }),
);

test.for([
  { hovered: 2, action: undo({ steps: 1 }) },
  { hovered: 1, action: undo({ steps: 2 }) },
  { hovered: -2, action: redo({ steps: 1 }) },
  { hovered: -1, action: redo({ steps: 2 }) },
])(
  "hovering history entry $hovered previews the room as clicking it would leave it",
  ({ hovered, action }) => {
    const state0 = stateWithHistoryBothWays;
    const state1Hovered = reduceLevelEditorActions(
      state0,
      undoHovered(hovered),
    );
    const state1Stepped = reduceLevelEditorActions(state0, action);

    expect(
      selectCurrentEditingRoomJsonWithPreviews({
        levelEditor: state1Hovered,
      } as EditorRootState),
    ).toStrictEqual(
      selectCurrentCommittedRoomJsonFromLevelEditorState(state1Stepped),
    );
  },
);

test("the room previewed by hovering the history is the same object until the room or its history changes", () => {
  const state0Hovered = reduceLevelEditorActions(
    stateWithHistoryBothWays,
    undoHovered(1),
  );
  const state1UnrelatedChange = reduceLevelEditorActions(
    state0Hovered,
    setAutoCoalesce(true),
  );

  expect(
    selectRoomJsonWithPreviews(
      { levelEditor: state1UnrelatedChange } as EditorRootState,
      testRoomId,
    ),
  ).toBe(
    selectRoomJsonWithPreviews(
      { levelEditor: state0Hovered } as EditorRootState,
      testRoomId,
    ),
  );
});

test("hovering the history leaves the preview of rooms it wouldn't step as they are", () => {
  const state0Hovered = reduceLevelEditorActions(
    stateWithHistoryBothWays,
    undoHovered(1),
  );

  expect(
    selectRoomJsonWithPreviews(
      { levelEditor: state0Hovered } as EditorRootState,
      roomB,
    ),
  ).toBe(state0Hovered.campaignInProgress.rooms[roomB]);
});
