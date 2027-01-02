import { produce } from "immer";
import { expect, test } from "vitest";

import type { EditorRoomItemId } from "../editorTypes";
import { selectCurrentCommittedRoomJsonFromLevelEditorState } from "../slice/levelEditorSelectors";
import {
  editorStateWithOneRoomWithNoItems,
  testRoomId,
} from "../slice/reducers/__test__/storeStates";
import { targetingControllerGroups } from "./targetingControllerGroups";

test("controllers targeting the item the same are grouped, before each of the rest alone", () => {
  const charlesId = "charles" as EditorRoomItemId;
  const state0WithControllers = produce(
    editorStateWithOneRoomWithNoItems,
    (stateDraft) => {
      const roomDraft = stateDraft.campaignInProgress.rooms[testRoomId];
      roomDraft.items["notTargeting1" as EditorRoomItemId] = {
        type: "switch",
        config: { initiallyOn: true, controls: [] },
        position: { x: 0, y: 0, z: 0 },
      };
      roomDraft.items["sameA" as EditorRoomItemId] = {
        type: "switch",
        config: {
          initiallyOn: true,
          controls: [
            { expectType: "charles", itemIds: [charlesId], disabled: false },
          ],
        },
        position: { x: 1, y: 0, z: 0 },
      };
      roomDraft.items["different" as EditorRoomItemId] = {
        type: "button",
        config: {
          controls: [
            { expectType: "charles", itemIds: [charlesId], disabled: true },
          ],
        },
        position: { x: 2, y: 0, z: 0 },
      };
      roomDraft.items["sameB" as EditorRoomItemId] = {
        type: "timer",
        config: {
          period: 500,
          initiallyOn: true,
          controls: [{ expectType: "charles", disabled: false }],
        },
        position: { x: 3, y: 0, z: 0 },
      };
      roomDraft.items["notTargeting2" as EditorRoomItemId] = {
        type: "switch",
        config: { initiallyOn: false, controls: [] },
        position: { x: 4, y: 0, z: 0 },
      };
      roomDraft.items[charlesId] = {
        type: "charles",
        config: {},
        position: { x: 5, y: 0, z: 0 },
      };
    },
  );

  expect<EditorRoomItemId[][]>(
    targetingControllerGroups(
      selectCurrentCommittedRoomJsonFromLevelEditorState(state0WithControllers),
      {
        jsonItemId: charlesId,
        type: "charles",
      },
    ),
  ).toEqual<EditorRoomItemId[][]>([
    ["sameA" as EditorRoomItemId, "sameB" as EditorRoomItemId],
    ["different" as EditorRoomItemId],
    ["notTargeting1" as EditorRoomItemId],
    ["notTargeting2" as EditorRoomItemId],
  ]);
});
