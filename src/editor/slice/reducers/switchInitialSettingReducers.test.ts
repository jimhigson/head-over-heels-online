import { produce } from "immer";
import { expect, test } from "vitest";

import type { EditorJsonItemUnion, EditorRoomItemId } from "../../editorTypes";
import { selectCurrentCommittedRoomJsonFromLevelEditorState } from "../levelEditorSelectors";
import {
  flipSelectedSwitchItemsInitiallyOn,
  setSelectedItemsInRoom,
} from "../levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

test("flipping a switch that starts on makes it start off", () => {
  const state0WithSwitch = produce(
    editorStateWithOneRoomWithNoItems,
    (draft) => {
      draft.campaignInProgress.rooms[testRoomId].items[
        "s" as EditorRoomItemId
      ] = {
        type: "switch",
        config: { initiallyOn: true, controls: [] },
        position: { x: 0, y: 0, z: 0 },
      };
    },
  );
  const state1AfterFlip = reduceLevelEditorActions(
    state0WithSwitch,
    setSelectedItemsInRoom({
      selection: [
        { jsonItemId: "s" as EditorRoomItemId, whichEditorGhost: undefined },
      ],
    }),
    flipSelectedSwitchItemsInitiallyOn({ timestamp: 0 }),
  );
  expect<EditorJsonItemUnion>(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterFlip).items[
      "s" as EditorRoomItemId
    ],
  ).toEqual<EditorJsonItemUnion>({
    type: "switch",
    config: { initiallyOn: false, controls: [] },
    position: { x: 0, y: 0, z: 0 },
  });
});
