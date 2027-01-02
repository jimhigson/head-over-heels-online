import { configureStore } from "@reduxjs/toolkit";
import { produce } from "immer";
import { expect, test } from "vitest";

import { projectWorldXyzToScreenXy } from "../../../game/render/projections";
import { blockSizePx } from "../../../model/blockSizePx";
import { addDoorToRoom } from "../../../model/inPlaceMutators/addDoorToRoom";
import { createNewRoom } from "../../../model/inPlaceMutators/createNewRoom";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import { iterateRoomJsonItemsWithIds } from "../../../model/RoomJsonItemIterators";
import type { EditorAppStore, EditorRootState } from "../../../store/store";
import {
  type DirectionXy4,
  doorAlongAxis,
  type Xy,
  type Xyz,
} from "../../../utils/vectors/vectors";
import type {
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../../editorTypes";
import { LoadedRoomCache } from "../../loadedRoomCache/LoadedRoomCache";
import { selectPreviewOnlyJsonItemIds } from "../../slice/levelEditorSelectors";
import {
  applyItemTool,
  levelEditorSlice,
  resetPreviewedEdits,
  setTool,
} from "../../slice/levelEditorSlice";
import { loadEditorRoom } from "../../slice/loadEditorRoom";
import {
  editorStateWithOneRoomWithNoItems,
  testOpenRoomId,
  testRoomId,
} from "../../slice/reducers/__test__/storeStates";
import type { ItemTool, Tool } from "../interactivity/Tool";
import {
  findItemInPlayForPicking,
  ItemToolHandler,
} from "../interactivity/toolHandlers/ItemToolHandler";
import { setupRenderRoom } from "./__test__/setupRenderRoom";
import { findPointerPointingAt } from "./findPointerPointingAt";
import { itemToolPutDownLocation } from "./itemToolPutDownLocation";

const renderRoom = await setupRenderRoom();

const doorTool: ItemTool<"door"> = {
  type: "door",
  config: { toRoom: "+" as EditorRoomId, direction: "away" },
};
const tool = { type: "item", items: [doorTool] } as Tool;

/**
 * positions are along the wall, and up it
 */
type WallPosition = { along: number; z: number };

const positionInWall = (
  direction: DirectionXy4,
  { along, z }: WallPosition,
): Xyz => {
  const through = direction === "away" || direction === "left" ? 8 : 0;
  return doorAlongAxis(direction) === "x" ?
      { x: along, y: through, z }
    : { x: through, y: along, z };
};

/**
 * put the pointer over the middle of a block of the wall, in a room with
 * these doors in that wall, and get where the door tool would put a door
 */
const putDownDoor = (
  direction: DirectionXy4,
  cameraAngle: Xy,
  doors: WallPosition[],
  pointAt: WallPosition,
): undefined | WallPosition => {
  const roomJson = createNewRoom(
    { x: 8, y: 8 },
    { hue: "cyan", shade: "basic" },
    "blacktooth",
    [{ x: 0, y: 0 }],
  ) as EditorRoomJson;
  for (const door of doors) {
    addDoorToRoom<EditorRoomId, EditorRoomItemId>(
      roomJson,
      positionInWall(direction, door),
      direction,
      { toRoom: "otherRoom" as EditorRoomId },
    );
  }
  const room = loadEditorRoom("testRoom" as EditorRoomId, roomJson);

  const { x, y, z } = positionInWall(direction, pointAt);
  const alongAxis = doorAlongAxis(direction);
  const pointingAt = findPointerPointingAt({
    scrXy: projectWorldXyzToScreenXy(
      {
        x: (x + (alongAxis === "x" ? 0.5 : 0)) * blockSizePx.x,
        y: (y + (alongAxis === "y" ? 0.5 : 0)) * blockSizePx.y,
        z: z * blockSizePx.z + 1,
      },
      cameraAngle,
    ),
    room,
    tool,
    toolHandler: new ItemToolHandler(),
    gridResolution: 1,
    cameraAngle,
    roomRenderer: renderRoom(room, cameraAngle),
    previewOnlyJsonItemIds: new Set<EditorRoomItemId>(),
  });
  if (pointingAt.world === undefined) {
    return undefined;
  }
  const position = itemToolPutDownLocation(
    { ...pointingAt, world: pointingAt.world },
    findItemInPlayForPicking(room, pointingAt.world.itemId)!,
    doorTool,
    roomJson,
  );
  return position && { along: position[alongAxis], z: position.z };
};

const wallsFacingCamera: { direction: DirectionXy4; cameraAngle: Xy }[] = [
  { direction: "away", cameraAngle: { x: 1, y: 0 } },
  { direction: "left", cameraAngle: { x: 1, y: 0 } },
  { direction: "towards", cameraAngle: { x: -1, y: 0 } },
  { direction: "right", cameraAngle: { x: -1, y: 0 } },
];

test.for(
  wallsFacingCamera.flatMap((wall) =>
    [
      {
        name: "over an empty wall",
        doors: [],
        pointAt: { along: 2, z: 1 },
        expected: { along: 2, z: 1 },
      },
      {
        name: "well above a door",
        doors: [{ along: 3, z: 0 }],
        pointAt: { along: 3, z: 7 },
        expected: { along: 3, z: 7 },
      },
      {
        name: "just above a door, going up to have room for legs",
        doors: [{ along: 3, z: 0 }],
        pointAt: { along: 3, z: 4 },
        expected: { along: 3, z: 5 },
      },
      {
        name: "high on the wall after a door",
        doors: [{ along: 3, z: 0 }],
        pointAt: { along: 5, z: 9 },
        expected: { along: 5, z: 9 },
      },
      {
        name: "high on the wall before a door",
        doors: [{ along: 3, z: 0 }],
        pointAt: { along: 2, z: 9 },
        expected: { along: 2, z: 9 },
      },
      {
        name: "above half of a door",
        doors: [{ along: 3, z: 0 }],
        pointAt: { along: 4, z: 6 },
        expected: { along: 4, z: 6 },
      },
      {
        name: "on the legs of a door, with room below it",
        doors: [{ along: 3, z: 7 }],
        pointAt: { along: 3, z: 1 },
        expected: { along: 3, z: 1 },
      },
      {
        name: "on the legs of a door, going down to have room for them",
        doors: [{ along: 3, z: 7 }],
        pointAt: { along: 3, z: 4 },
        expected: { along: 3, z: 2 },
      },
      {
        name: "on the legs of a door just high enough to have a door below it",
        doors: [{ along: 3, z: 5 }],
        pointAt: { along: 3, z: 2 },
        expected: { along: 3, z: 0 },
      },
      {
        name: "on the legs of a door too low to have a door below it",
        doors: [{ along: 3, z: 4 }],
        pointAt: { along: 3, z: 2 },
        expected: undefined,
      },
      {
        name: "on legs between two doors, with just enough room for a third",
        doors: [
          { along: 3, z: 0 },
          { along: 3, z: 10 },
        ],
        pointAt: { along: 3, z: 7 },
        expected: { along: 3, z: 5 },
      },
      {
        name: "on legs between two doors, without room for a third",
        doors: [
          { along: 3, z: 0 },
          { along: 3, z: 9 },
        ],
        pointAt: { along: 3, z: 6 },
        expected: undefined,
      },
      {
        name: "on the wall by a door, going beside it",
        doors: [{ along: 3, z: 0 }],
        pointAt: { along: 2, z: 1 },
        expected: { along: 1, z: 1 },
      },
    ].map((pointingCase) => ({ ...wall, ...pointingCase })),
  ),
)(
  "door tool pointing at the $direction wall, $name",
  ({ direction, cameraAngle, doors, pointAt, expected }) => {
    expect(putDownDoor(direction, cameraAngle, doors, pointAt)).toEqual(
      expected,
    );
  },
);

test.for(
  wallsFacingCamera.flatMap((wall) => [
    { ...wall, name: "a door's legs", blockInFront: false, found: "doorLegs" },
    {
      ...wall,
      name: "a block in front of a door's legs",
      blockInFront: true,
      found: "block",
    },
  ]),
)(
  "a tool for an item other than a door points at $name by the $direction wall",
  ({ direction, cameraAngle, blockInFront, found }) => {
    const roomJson = createNewRoom(
      { x: 8, y: 8 },
      { hue: "cyan", shade: "basic" },
      "blacktooth",
      [{ x: 0, y: 0 }],
    ) as EditorRoomJson;
    addDoorToRoom<EditorRoomId, EditorRoomItemId>(
      roomJson,
      positionInWall(direction, { along: 3, z: 4 }),
      direction,
      { toRoom: "otherRoom" as EditorRoomId },
    );
    const { x, y } = positionInWall(direction, { along: 3, z: 0 });
    if (blockInFront) {
      // against the wall, inside the room:
      roomJson.items["blockInFront" as EditorRoomItemId] = {
        type: "block",
        position: { x: Math.min(x, 7), y: Math.min(y, 7), z: 2 },
        config: { style: "organic" },
      };
    }
    const room = loadEditorRoom("testRoom" as EditorRoomId, roomJson);
    const alongAxis = doorAlongAxis(direction);

    const pointingAt = findPointerPointingAt({
      scrXy: projectWorldXyzToScreenXy(
        {
          x: (x + (alongAxis === "x" ? 0.5 : 0)) * blockSizePx.x,
          y: (y + (alongAxis === "y" ? 0.5 : 0)) * blockSizePx.y,
          z: 2.5 * blockSizePx.z,
        },
        cameraAngle,
      ),
      room,
      tool: {
        type: "item",
        items: [{ type: "block", config: { style: "organic" } }],
      },
      toolHandler: new ItemToolHandler(),
      gridResolution: 1,
      cameraAngle,
      roomRenderer: renderRoom(room, cameraAngle),
      previewOnlyJsonItemIds: new Set<EditorRoomItemId>(),
    });

    expect(room.items[pointingAt.world!.itemId].type).toBe(found);
  },
);

test.for([
  { name: "legs", doorZ: 7, pointAtZ: 2, previewAt: { x: 3, y: 8, z: 2 } },
  { name: "blocker", doorZ: 0, pointAtZ: 6, previewAt: { x: 4, y: 8, z: 6 } },
])(
  "previewing a new door leaves the pointer on the $name it was put on",
  ({ doorZ, pointAtZ, previewAt }) => {
    const state0OneDoor = produce(
      editorStateWithOneRoomWithNoItems,
      ({ campaignInProgress }) => {
        campaignInProgress.rooms[testRoomId] = createNewRoom(
          { x: 8, y: 8 },
          { hue: "cyan", shade: "basic" },
          "blacktooth",
          [{ x: 0, y: 0 }],
        ) as EditorRoomJson;
        addDoorToRoom<EditorRoomId, EditorRoomItemId>(
          campaignInProgress.rooms[testRoomId] as EditorRoomJson,
          { x: 3, y: 8, z: doorZ },
          "away",
          { toRoom: testRoomId },
        );
      },
    );
    const [[, door]] = iterateRoomJsonItemsWithIds(
      (state0OneDoor.campaignInProgress.rooms[testRoomId] as EditorRoomJson)
        .items,
      "door",
    ).toArray();
    const store = configureStore({
      reducer: { levelEditor: levelEditorSlice.reducer },
      preloadedState: { levelEditor: state0OneDoor },
    });
    const loadedRoom = new LoadedRoomCache(
      // the slice is all that a loaded room follows:
      store as unknown as EditorAppStore,
      testOpenRoomId,
    );
    const cameraAngle = { x: 1, y: 0 };
    const room = loadedRoom.getRoomState();
    const roomRenderer = renderRoom(room, cameraAngle);
    const pointedAtItemId = () => {
      roomRenderer.tick({ deltaMS: 0, timingRecord: undefined });
      return findPointerPointingAt({
        scrXy: projectWorldXyzToScreenXy(
          {
            x: (previewAt.x + 0.5) * blockSizePx.x,
            y: 8 * blockSizePx.y,
            z: pointAtZ * blockSizePx.z + 1,
          },
          cameraAngle,
        ),
        room,
        tool,
        toolHandler: new ItemToolHandler(),
        gridResolution: 1,
        cameraAngle,
        roomRenderer,
        previewOnlyJsonItemIds: selectPreviewOnlyJsonItemIds(
          store.getState() as EditorRootState,
          testRoomId,
        ),
      }).world?.itemId;
    };
    const itemIdBeforePreview = pointedAtItemId();

    store.dispatch(setTool(tool));
    store.dispatch(
      applyItemTool({
        roomId: testRoomId,
        blockPosition: previewAt,
        pointedAtItemJson: door,
        preview: true,
        timestamp: 0,
      }),
    );

    expect(pointedAtItemId()).toBe(itemIdBeforePreview);
  },
);

test.for([
  { previewOn: "away", thenCleared: false },
  { previewOn: "away", thenCleared: true },
  { previewOn: "right", thenCleared: false },
  { previewOn: "right", thenCleared: true },
] as const)(
  "pointing above the drawn away wall finds it after a preview on the $previewOn wall (cleared: $thenCleared)",
  ({ previewOn, thenCleared }) => {
    const state0TwoWalls = produce(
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
    const [[, previewedWall]] = iterateRoomJsonItemsWithIds(
      (state0TwoWalls.campaignInProgress.rooms[testRoomId] as EditorRoomJson)
        .items,
      "wall",
    )
      .filter(([, { config }]) => config.direction === previewOn)
      .toArray();
    const store = configureStore({
      reducer: { levelEditor: levelEditorSlice.reducer },
      preloadedState: { levelEditor: state0TwoWalls },
    });
    const loadedRoom = new LoadedRoomCache(
      // the slice is all that a loaded room follows:
      store as unknown as EditorAppStore,
      testOpenRoomId,
    );
    const room = loadedRoom.getRoomState();
    // the hidden right wall is also under the point that is pointed at:
    const cameraAngle = { x: 1, y: 0 };
    const roomRenderer = renderRoom(room, cameraAngle);

    store.dispatch(setTool(tool));
    store.dispatch(
      applyItemTool({
        roomId: testRoomId,
        blockPosition:
          previewOn === "away" ? { x: 1, y: 8, z: 0 } : { x: 0, y: 5, z: 0 },
        pointedAtItemJson: previewedWall,
        preview: true,
        timestamp: 0,
      }),
    );
    roomRenderer.tick({ deltaMS: 0, timingRecord: undefined });
    expect(
      roomItemsIterable(room.itemsOverriddenByPreview).some(
        (item) => item.type === "wall",
      ),
    ).toBe(true);
    if (thenCleared) {
      store.dispatch(resetPreviewedEdits());
      roomRenderer.tick({ deltaMS: 0, timingRecord: undefined });
    }

    expect(
      findPointerPointingAt({
        scrXy: projectWorldXyzToScreenXy(
          {
            x: 1.5 * blockSizePx.x,
            y: 8 * blockSizePx.y,
            z: 8 * blockSizePx.z,
          },
          cameraAngle,
        ),
        room,
        tool,
        toolHandler: new ItemToolHandler(),
        gridResolution: 1,
        cameraAngle,
        roomRenderer,
        previewOnlyJsonItemIds: selectPreviewOnlyJsonItemIds(
          store.getState() as EditorRootState,
          testRoomId,
        ),
      }).world?.onItem.face,
    ).toMatchObject({ y: -1 });
  },
);
