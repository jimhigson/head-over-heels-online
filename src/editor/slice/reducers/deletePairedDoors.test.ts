// @vitest-environment happy-dom
import { produce } from "immer";
import { expect, test } from "vitest";

import { createNewRoom } from "../../../model/inPlaceMutators/createNewRoom";
import { iterateRoomJsonItemsWithIds } from "../../../model/RoomJsonItemIterators";
import type { EditorRoomId, EditorRoomJson } from "../../editorTypes";
import {
  applyItemTool,
  deleteSelected,
  type LevelEditorState,
  redo,
  setSelectedItemsInRoom,
  setTool,
  undo,
} from "../levelEditorSlice";
import {
  doorItemToolWithAutoAddRooms,
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

const doorsIn = (state: LevelEditorState, roomId: EditorRoomId) =>
  iterateRoomJsonItemsWithIds(
    (state.campaignInProgress.rooms[roomId] as EditorRoomJson).items,
    "door",
  ).toArray();

const wallLength = (
  state: LevelEditorState,
  roomId: EditorRoomId,
  direction: "away" | "towards",
): number =>
  iterateRoomJsonItemsWithIds(
    (state.campaignInProgress.rooms[roomId] as EditorRoomJson).items,
    "wall",
  )
    .filter(([, { config }]) => config.direction === direction)
    .reduce((total, [, { config }]) => total + config.tiles.length, 0);

const state0NewRoom = produce(
  editorStateWithOneRoomWithNoItems,
  ({ campaignInProgress }) => {
    campaignInProgress.rooms[testRoomId] = createNewRoom(
      { x: 8, y: 8 },
      { hue: "cyan", shade: "basic" },
      "blacktooth",
      [{ x: 0, y: 0 }],
    ) as EditorRoomJson;
  },
);

const [[, awayWall]] = iterateRoomJsonItemsWithIds(
  (state0NewRoom.campaignInProgress.rooms[testRoomId] as EditorRoomJson).items,
  "wall",
)
  .filter(([, { config }]) => config.direction === "away")
  .toArray();

const state1TwoDoors = reduceLevelEditorActions(
  state0NewRoom,
  setTool(doorItemToolWithAutoAddRooms),
  ...[1, 5].map((x) =>
    applyItemTool({
      roomId: testRoomId,
      blockPosition: { x, y: 8, z: 0 },
      pointedAtItemJson: awayWall,
      preview: false,
      timestamp: 0,
    }),
  ),
);

const [[firstDoorId, firstDoor], [secondDoorId]] = doorsIn(
  state1TwoDoors,
  testRoomId,
);
const otherRoomId = firstDoor.config.toRoom as EditorRoomId;

test.for([
  { name: "first", deletedDoorId: firstDoorId, remainingX: 5 },
  { name: "second", deletedDoorId: secondDoorId, remainingX: 1 },
])(
  "deleting the $name of two doors to a room also deletes the door back through it",
  ({ deletedDoorId, remainingX }) => {
    expect(doorsIn(state1TwoDoors, otherRoomId)).toHaveLength(2);

    const state2Deleted = reduceLevelEditorActions(
      state1TwoDoors,
      setSelectedItemsInRoom({
        selection: [{ jsonItemId: deletedDoorId, whichEditorGhost: undefined }],
      }),
      deleteSelected({ timestamp: 1 }),
    );

    for (const roomId of [testRoomId, otherRoomId]) {
      expect(
        doorsIn(state2Deleted, roomId).map(([, { position }]) => position.x),
      ).toEqual([remainingX]);
    }
    expect(wallLength(state2Deleted, otherRoomId, "towards")).toBe(6);
  },
);

test("deleting both doors to a room deletes both doors back", () => {
  const state2Deleted = reduceLevelEditorActions(
    state1TwoDoors,
    setSelectedItemsInRoom({
      selection: [firstDoorId, secondDoorId].map((jsonItemId) => ({
        jsonItemId,
        whichEditorGhost: undefined,
      })),
    }),
    deleteSelected({ timestamp: 1 }),
  );

  expect(doorsIn(state2Deleted, testRoomId)).toEqual([]);
  expect(doorsIn(state2Deleted, otherRoomId)).toEqual([]);
});

test("deleting a pair of doors undoes and redoes in both rooms together", () => {
  const state2Deleted = reduceLevelEditorActions(
    state1TwoDoors,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: firstDoorId, whichEditorGhost: undefined }],
    }),
    deleteSelected({ timestamp: 1 }),
  );
  const state3Undone = reduceLevelEditorActions(state2Deleted, undo());
  const state4Redone = reduceLevelEditorActions(state3Undone, redo());

  expect(state3Undone.campaignInProgress.rooms).toEqual(
    state1TwoDoors.campaignInProgress.rooms,
  );
  expect(state4Redone.campaignInProgress.rooms).toEqual(
    state2Deleted.campaignInProgress.rooms,
  );
});

test("doors back are kept where it's ambiguous which one matches the deleted door", () => {
  const state1Unpaired = produce(state1TwoDoors, ({ campaignInProgress }) => {
    for (const roomId of [testRoomId, otherRoomId]) {
      for (const [, door] of iterateRoomJsonItemsWithIds(
        campaignInProgress.rooms[roomId].items,
        "door",
      )) {
        delete door.config.toItemId;
      }
    }
  });

  const state2Deleted = reduceLevelEditorActions(
    state1Unpaired,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: firstDoorId, whichEditorGhost: undefined }],
    }),
    deleteSelected({ timestamp: 1 }),
  );

  expect(doorsIn(state2Deleted, testRoomId)).toHaveLength(1);
  expect(doorsIn(state2Deleted, otherRoomId)).toHaveLength(2);
});

test("a door back that another door also leads to is kept", () => {
  const state1OneDoorBack = produce(
    state1TwoDoors,
    ({ campaignInProgress }) => {
      const [[, firstDoorBack], [secondDoorBackId]] =
        iterateRoomJsonItemsWithIds(
          campaignInProgress.rooms[otherRoomId].items,
          "door",
        ).toArray();
      delete campaignInProgress.rooms[otherRoomId].items[secondDoorBackId];
      delete firstDoorBack.config.toItemId;
      for (const [, door] of iterateRoomJsonItemsWithIds(
        campaignInProgress.rooms[testRoomId].items,
        "door",
      )) {
        delete door.config.toItemId;
      }
    },
  );

  const state2Deleted = reduceLevelEditorActions(
    state1OneDoorBack,
    setSelectedItemsInRoom({
      selection: [{ jsonItemId: firstDoorId, whichEditorGhost: undefined }],
    }),
    deleteSelected({ timestamp: 1 }),
  );

  expect(doorsIn(state2Deleted, otherRoomId)).toHaveLength(1);
});
