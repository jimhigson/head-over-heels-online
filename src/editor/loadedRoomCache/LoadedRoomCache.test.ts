import { configureStore } from "@reduxjs/toolkit";
import { produce } from "immer";
import { expect, test } from "vitest";

import type { EditorAppStore } from "../../store/store";
import { keys } from "../../utils/entries";
import type { EditorRoomItemId } from "../editorTypes";
import {
  levelEditorSlice,
  localCampaignMigrated,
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
