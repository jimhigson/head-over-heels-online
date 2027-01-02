// @vitest-environment happy-dom
import { produce } from "immer";
import { beforeEach, expect, test } from "vitest";

import { createNewRoom } from "../../../model/inPlaceMutators/createNewRoom";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import { iterateRoomJsonItemsWithIds } from "../../../model/RoomJsonItemIterators";
import type { Xyz } from "../../../utils/vectors/vectors";
import type {
  EditorJsonItemUnion,
  EditorRoomItemId,
  EditorRoomJson,
} from "../../editorTypes";
import { selectCurrentCommittedRoomJsonFromLevelEditorState } from "../levelEditorSelectors";
import {
  applyItemTool,
  deleteSelected,
  type LevelEditorState,
  setSelectedItemsInRoom,
  setTool,
  undo,
} from "../levelEditorSlice";
import { loadEditorRoom } from "../loadEditorRoom";
import { simulatePointerToolDragWithMouse } from "./__test__/simulatePointerToolDragWithMouse";
import {
  doorItemToolWithoutAutoAddRooms,
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

const committedRoom = (state: LevelEditorState) =>
  selectCurrentCommittedRoomJsonFromLevelEditorState(state) as EditorRoomJson;

const doorPositions = (state: LevelEditorState): Xyz[] =>
  iterateRoomJsonItemsWithIds(committedRoom(state).items, "door")
    .map(([, door]) => door.position)
    .toArray();

/**
 * how many blocks of the towards wall have wall in them
 */
const towardsWallLength = (state: LevelEditorState): number =>
  iterateRoomJsonItemsWithIds(committedRoom(state).items, "wall")
    .filter(([, { config }]) => config.direction === "towards")
    .reduce((total, [, { config }]) => total + config.tiles.length, 0);

const putDownDoor = (
  blockPosition: Xyz,
  pointedAtItemJson: EditorJsonItemUnion,
) =>
  applyItemTool({
    roomId: testRoomId,
    blockPosition,
    pointedAtItemJson,
    preview: false,
    timestamp: 0,
  });

const state0EmptyRoom = produce(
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

let state1LowerDoor: LevelEditorState;
let lowerDoorId: EditorRoomItemId;

beforeEach(() => {
  const [[, wall]] = iterateRoomJsonItemsWithIds(
    committedRoom(state0EmptyRoom).items,
    "wall",
  )
    .filter(([, { config }]) => config.direction === "towards")
    .toArray();
  state1LowerDoor = reduceLevelEditorActions(
    state0EmptyRoom,
    setTool(doorItemToolWithoutAutoAddRooms),
    putDownDoor({ x: 3, y: 0, z: 0 }, wall),
  );
  [[lowerDoorId]] = iterateRoomJsonItemsWithIds(
    committedRoom(state1LowerDoor).items,
    "door",
  ).toArray();
});

test("a door can be put right above another, pointing at the door, and undone", () => {
  const state2UpperDoor = reduceLevelEditorActions(
    state1LowerDoor,
    putDownDoor(
      { x: 3, y: 0, z: 5 },
      committedRoom(state1LowerDoor).items[lowerDoorId],
    ),
  );
  expect(doorPositions(state2UpperDoor)).toEqual<Xyz[]>([
    { x: 3, y: 0, z: 0 },
    { x: 3, y: 0, z: 5 },
  ]);
  expect(towardsWallLength(state2UpperDoor)).toBe(6);

  const state3Undone = reduceLevelEditorActions(state2UpperDoor, undo());
  expect(committedRoom(state3Undone)).toEqual(committedRoom(state1LowerDoor));
});

test.for([
  { name: "right above", x: 3, lengthWithBoth: 6, lengthAfterDelete: 6 },
  { name: "half above", x: 4, lengthWithBoth: 5, lengthAfterDelete: 6 },
])(
  "deleting a door with another $name it puts back wall only where neither is",
  ({ x, lengthWithBoth, lengthAfterDelete }) => {
    const state2UpperDoor = reduceLevelEditorActions(
      state1LowerDoor,
      putDownDoor(
        { x, y: 0, z: 5 },
        committedRoom(state1LowerDoor).items[lowerDoorId],
      ),
    );
    expect(towardsWallLength(state2UpperDoor)).toBe(lengthWithBoth);

    const state3LowerDeleted = reduceLevelEditorActions(
      state2UpperDoor,
      setSelectedItemsInRoom({
        selection: [{ jsonItemId: lowerDoorId, whichEditorGhost: undefined }],
      }),
      deleteSelected({ timestamp: 1 }),
    );
    expect(doorPositions(state3LowerDeleted)).toEqual<Xyz[]>([
      { x, y: 0, z: 5 },
    ]);
    expect(towardsWallLength(state3LowerDeleted)).toBe(lengthAfterDelete);
  },
);

test.for([
  { name: "along to be half above", move: { x: -1, y: 0, z: 0 }, x: 4 },
  { name: "along to be right above", move: { x: -2, y: 0, z: 0 }, x: 3 },
])("a door can be dragged $name another door", ({ move, x }) => {
  const state2UpperDoor = reduceLevelEditorActions(
    state1LowerDoor,
    putDownDoor(
      { x: 5, y: 0, z: 5 },
      committedRoom(state1LowerDoor).items[lowerDoorId],
    ),
  );
  const [, [upperDoorId]] = iterateRoomJsonItemsWithIds(
    committedRoom(state2UpperDoor).items,
    "door",
  ).toArray();

  const state3Dragged = simulatePointerToolDragWithMouse(state2UpperDoor, {
    jsonItemIds: [upperDoorId],
    moves: [move],
  });
  expect(doorPositions(state3Dragged)).toEqual<Xyz[]>([
    { x: 3, y: 0, z: 0 },
    { x, y: 0, z: 5 },
  ]);
  // a wall fills every block that has no door:
  expect(towardsWallLength(state3Dragged)).toBe(x === 3 ? 6 : 5);
  expect(
    roomItemsIterable(
      loadEditorRoom(testRoomId, committedRoom(state3Dragged)).items,
    )
      .filter(({ type }) => type === "doorLegs")
      .toArray().length,
  ).toBe(x === 3 ? 1 : 2);
});

test("a door can't be dragged to less than 5 blocks above another", () => {
  const state2UpperDoor = reduceLevelEditorActions(
    state1LowerDoor,
    putDownDoor(
      { x: 5, y: 0, z: 4 },
      committedRoom(state1LowerDoor).items[lowerDoorId],
    ),
  );
  const [, [upperDoorId]] = iterateRoomJsonItemsWithIds(
    committedRoom(state2UpperDoor).items,
    "door",
  ).toArray();

  const state3Dragged = simulatePointerToolDragWithMouse(state2UpperDoor, {
    jsonItemIds: [upperDoorId],
    moves: [{ x: -2, y: 0, z: 0 }],
  });
  expect(doorPositions(state3Dragged)).not.toContainEqual<Xyz>({
    x: 3,
    y: 0,
    z: 4,
  });
});
