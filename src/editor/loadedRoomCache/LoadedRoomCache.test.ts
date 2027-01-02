import { configureStore } from "@reduxjs/toolkit";
import { produce } from "immer";
import { expect, test } from "vitest";

import { nowhereRoomId } from "../../model/json/ItemConfigMap";
import type { EditorAppStore } from "../../store/store";
import { keys } from "../../utils/entries";
import type {
  EditorJsonItem,
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../editorTypes";
import {
  levelEditorSlice,
  localCampaignMigrated,
  roomJsonEdited,
  undo,
} from "../slice/levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  testOpenRoomId,
  testRoomId,
} from "../slice/reducers/__test__/storeStates";
import { LoadedRoomCache } from "./LoadedRoomCache";

const blockId = "block" as EditorRoomItemId;

test("the room of a campaign in an older format isn't loaded until the campaign is migrated", () => {
  const state0InOlderFormat = produce(
    editorStateWithOneRoomWithNoItems,
    ({ campaignInProgress }) => {
      campaignInProgress.formatVersion = 1;
      campaignInProgress.rooms[testRoomId].items[blockId] = {
        type: "block",
        position: { x: 0, y: 0, z: 0 },
        config: { style: "organic" },
      };
    },
  );
  const store = configureStore({
    reducer: { levelEditor: levelEditorSlice.reducer },
    preloadedState: { levelEditor: state0InOlderFormat },
  });

  const loadedRoom = new LoadedRoomCache(
    // the slice is all that a loaded room follows:
    store as unknown as EditorAppStore,
    testOpenRoomId,
  );
  expect(() => loadedRoom.getRoomState()).toThrow();

  store.dispatch(localCampaignMigrated());
  expect(keys(loadedRoom.getRoomState().items)).toContain(blockId);
});

test("a door's loaded parts follow another door being added above it, and removed again", () => {
  const lowerDoorId = "lowerDoor" as EditorRoomItemId;
  const upperDoorId = "upperDoor" as EditorRoomItemId;
  const blockerId = `${lowerDoorId}/blockerAbove` as EditorRoomItemId;
  const door: EditorJsonItem<"door"> = {
    type: "door",
    position: { x: 2, y: 0, z: 0 },
    config: { direction: "towards", toRoom: nowhereRoomId as EditorRoomId },
  };
  const state0LowerDoor = produce(
    editorStateWithOneRoomWithNoItems,
    ({ campaignInProgress }) => {
      campaignInProgress.rooms[testRoomId].items[lowerDoorId] = door;
    },
  );
  const store = configureStore({
    reducer: { levelEditor: levelEditorSlice.reducer },
    preloadedState: { levelEditor: state0LowerDoor },
  });
  const loadedRoom = new LoadedRoomCache(
    // the slice is all that a loaded room follows:
    store as unknown as EditorAppStore,
    testOpenRoomId,
  );
  const lowerDoorRoom = state0LowerDoor.campaignInProgress.rooms[
    testRoomId
  ] as EditorRoomJson;
  expect(keys(loadedRoom.getRoomState().items)).toContain(blockerId);

  store.dispatch(
    roomJsonEdited({
      roomJson: produce(lowerDoorRoom, (draft) => {
        draft.items[upperDoorId] = { ...door, position: { x: 2, y: 0, z: 5 } };
      }),
      timestamp: 0,
    }),
  );
  expect(keys(loadedRoom.getRoomState().items)).not.toContain(blockerId);

  store.dispatch(undo());
  expect(keys(loadedRoom.getRoomState().items)).toContain(blockerId);
});
