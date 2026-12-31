import { produce } from "immer";
import seedrandom from "seedrandom";
import { afterEach, expect, test, vi } from "vitest";

import type { JsonItemType } from "../../model/json/JsonItem";
import { iterateRoomJsonItemsWithIds } from "../../model/RoomJsonItemIterators";
import { keys } from "../../utils/entries";
import { unitVectors } from "../../utils/vectors/unitVectors";
import {
  directionsXy4,
  type DirectionXy4,
  originXyz,
} from "../../utils/vectors/vectors";
import type {
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../editorTypes";
import { initialLevelEditorSliceState } from "./initialLevelEditorSliceState";
import {
  addRoom,
  applyItemTool,
  campaignJsonAutoFixed,
  changeRoomColour,
  changeRoomScenery,
  changeToRoom,
  commitPendingNudge,
  deleteSelected,
  insertRoom,
  makeHoleInSelectedFloor,
  moveItemsToRoom,
  nudgeSelectedItems,
  redo,
  removeRoom,
  renameRoom,
  roomJsonEdited,
  setRoomAboveOrBelow,
  setSelectedBlocksDeadly,
  setSelectedFloorsType,
  setSelectedItemsInRoom,
  setTool,
  toggleRoomInSelection,
  undo,
} from "./levelEditorSlice";
import {
  doorItemToolWithAutoAddRooms,
  reduceLevelEditorActions,
  type ReducibleAction,
} from "./reducers/__test__/storeStates";

const [roomId] = initialLevelEditorSliceState.selectedRoomIds;

afterEach(() => {
  vi.restoreAllMocks();
});

const seeds = Array.from({ length: 128 }, (_, seed) => ({ seed }));

test.for(seeds)(
  "undoing and redoing random edits gets back the room as it was at each (seed $seed)",
  ({ seed }) => {
    const rng = seedrandom(String(seed));
    // the reducers give new rooms random colours:
    vi.spyOn(Math, "random").mockImplementation(rng);
    const pick = <T>(from: readonly T[]): T =>
      from[Math.floor(rng() * from.length)];
    const pickDirection = () => pick<DirectionXy4>(directionsXy4);

    let state = initialLevelEditorSliceState;
    const roomJson = () =>
      state.campaignInProgress.rooms[roomId] as EditorRoomJson;
    const undoCount = () => state.history[roomId]?.undo.length ?? 0;
    const pickOtherRoomId = (): EditorRoomId | undefined =>
      pick(
        keys(state.campaignInProgress.rooms).filter(
          (otherRoomId) => otherRoomId !== roomId,
        ),
      );
    /**
     * the actions, on an item of one of the types - or none if there isn't one
     */
    const onItemOfType = (
      types: JsonItemType[],
      ...actions: ReducibleAction[]
    ): ReducibleAction[] => {
      const itemIds = keys(roomJson().items).filter((itemId) =>
        types.includes(roomJson().items[itemId].type),
      );
      return itemIds.length === 0 ?
          []
        : [
            setSelectedItemsInRoom({
              selection: [
                { jsonItemId: pick(itemIds), whichEditorGhost: undefined },
              ],
            }),
            ...actions,
          ];
    };

    const stepsInRoom: Array<() => ReducibleAction[]> = [
      () => [
        changeRoomColour({
          colour: { hue: pick(["white", "green", "magenta"]) },
          timestamp: 0,
        }),
      ],
      () => [
        changeRoomScenery({
          sceneryName: pick(["jail", "market", "egyptus"]),
          timestamp: 0,
        }),
      ],
      () => [
        setTool({
          type: "item",
          items: [{ type: "block", config: { style: "organic" } }],
        }),
        applyItemTool({
          roomId,
          blockPosition: {
            x: Math.floor(rng() * 8),
            y: Math.floor(rng() * 8),
            z: Math.floor(rng() * 4),
          },
          pointedAtItemJson: iterateRoomJsonItemsWithIds(
            roomJson().items,
            "floor",
          ).next().value![1],
          preview: false,
          timestamp: 0,
        }),
      ],
      () => {
        const wall = pick(
          iterateRoomJsonItemsWithIds(roomJson().items, "wall")
            .map(([, wallItem]) => wallItem)
            // wide enough for a door:
            .filter(({ config: { tiles } }) => tiles.length >= 2)
            .toArray(),
        );
        return [
          setTool(doorItemToolWithAutoAddRooms),
          applyItemTool({
            roomId,
            blockPosition: wall.position,
            pointedAtItemJson: wall,
            preview: false,
            timestamp: 0,
          }),
        ];
      },
      () =>
        onItemOfType(
          ["block", "door", "player"],
          deleteSelected({ timestamp: 0 }),
        ),
      () =>
        onItemOfType(
          ["block"],
          setSelectedBlocksDeadly({ makeDeadly: true, timestamp: 0 }),
        ),
      () =>
        onItemOfType(
          ["block", "deadlyBlock", "player"],
          nudgeSelectedItems({
            positionDelta: unitVectors[pickDirection()],
            timesDelta: originXyz,
            timestamp: 0,
          }),
          commitPendingNudge(),
        ),
      () =>
        onItemOfType(
          ["floor"],
          setSelectedFloorsType({
            floorType: pick(["deadly", "none", "standable"]),
            timestamp: 0,
          }),
        ),
      () => onItemOfType(["floor"], makeHoleInSelectedFloor({ timestamp: 0 })),
      () => [
        roomJsonEdited({
          roomJson: { ...roomJson(), planet: pick(["moonbase", "safari"]) },
          timestamp: 0,
        }),
      ],
      () => {
        const toRoomId = pickOtherRoomId();
        const blocks = iterateRoomJsonItemsWithIds(
          roomJson().items,
          "block",
        ).toArray();
        return toRoomId === undefined || blocks.length === 0 ?
            []
          : [
              moveItemsToRoom({
                fromRoomId: roomId,
                itemIds: [pick(blocks)[0] as EditorRoomItemId],
                toRoomId,
                toSubRoomId: "*",
                blockPositionDelta: originXyz,
                timestamp: 0,
              }),
            ];
      },
    ];

    // these change the room too, without being a step to undo in it:
    const changesFromElsewhere: Array<() => ReducibleAction[]> = [
      () => [addRoom({})],
      () => [insertRoom({ direction: pickDirection() })],
      () => [
        setRoomAboveOrBelow({
          direction: pick(["up", "down"]),
          createNew: true,
        }),
      ],
      () => {
        const otherRoomId = pickOtherRoomId();
        return otherRoomId === undefined ?
            []
          : [
              renameRoom({
                fromRoomId: otherRoomId,
                toRoomId: `renamed-${rng()}` as EditorRoomId,
                timestamp: 0,
              }),
            ];
      },
      () => {
        const otherRoomId = pickOtherRoomId();
        return otherRoomId === undefined ?
            []
          : [removeRoom({ roomId: otherRoomId })];
      },
      () => {
        const otherRoomId = pickOtherRoomId();
        return otherRoomId === undefined ?
            []
          : [
              toggleRoomInSelection({ roomId: otherRoomId, subRoomId: "*" }),
              changeRoomColour({ colour: { hue: "yellow" }, timestamp: 0 }),
            ];
      },
      () => [
        campaignJsonAutoFixed({
          campaign: produce(state.campaignInProgress, (draft) => {
            for (const [, block] of iterateRoomJsonItemsWithIds(
              draft.rooms[roomId].items,
              "block",
            )) {
              block.position.z++;
            }
          }),
        }),
      ],
    ];

    /**
     * the room before each step made in it, oldest first
     */
    const roomBeforeSteps: EditorRoomJson[] = [];
    const makeEdits = (actions: ReducibleAction[]) => {
      const undoCountBefore = undoCount();
      const roomBefore = roomJson();
      state = reduceLevelEditorActions(state, ...actions, changeToRoom(roomId));
      if (undoCount() > undoCountBefore) {
        roomBeforeSteps.push(roomBefore);
      }
    };

    // a step first, so undoing everything gets back the starting room:
    makeEdits(stepsInRoom[0]());
    for (let editIndex = 0; editIndex < 40; editIndex++) {
      makeEdits(pick(rng() < 0.6 ? stepsInRoom : changesFromElsewhere)());
    }
    expect(roomBeforeSteps).toHaveLength(undoCount());

    const finalRoom = roomJson();
    /**
     * the room before each undo, the latest undone last
     */
    const roomBeforeUndos: EditorRoomJson[] = [];
    for (const roomBeforeStep of roomBeforeSteps.toReversed()) {
      roomBeforeUndos.push(roomJson());
      state = reduceLevelEditorActions(state, undo());
      expect(roomJson()).toStrictEqual(roomBeforeStep);
    }
    expect(roomJson()).toStrictEqual(
      initialLevelEditorSliceState.campaignInProgress.rooms[roomId],
    );

    for (const roomBeforeUndo of roomBeforeUndos.toReversed()) {
      state = reduceLevelEditorActions(state, redo());
      expect(roomJson()).toStrictEqual(roomBeforeUndo);
    }
    expect(roomJson()).toStrictEqual(finalRoom);
  },
);
