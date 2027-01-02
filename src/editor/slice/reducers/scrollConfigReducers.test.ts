import { produce } from "immer";
import { expect, test } from "vitest";

import type { ScrollConfig } from "../../../model/json/ItemConfigMap";
import type { EditorJsonItemUnion, EditorRoomItemId } from "../../editorTypes";
import { selectCurrentCommittedRoomJsonFromLevelEditorState } from "../levelEditorSelectors";
import {
  setSelectedItemsInRoom,
  setSelectedScrollsConfig,
  undo,
} from "../levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

const scrollId = "s" as EditorRoomItemId;

const scrollWith = (config: ScrollConfig): EditorJsonItemUnion => ({
  type: "pickup",
  config,
  position: { x: 0, y: 0, z: 0 },
});

const inlineConfig: ScrollConfig = {
  gives: "scroll",
  source: "inline",
  markdown: "## Notice\n\ntwo paragraphs",
};
const manualConfig: ScrollConfig = {
  gives: "scroll",
  source: "manual",
  page: "theGame",
};

test.for([
  {
    change: "other markdown",
    from: { ...inlineConfig, markdown: "## Before" },
    to: inlineConfig,
  },
  {
    change: "a page of the manual instead of markdown",
    from: inlineConfig,
    to: manualConfig,
  },
  {
    change: "markdown instead of a page of the manual",
    from: manualConfig,
    to: inlineConfig,
  },
])(
  "the selected scroll can be given $change, as one undo step",
  ({ from, to }) => {
    const state0WithScrollSelected = reduceLevelEditorActions(
      produce(editorStateWithOneRoomWithNoItems, (draft) => {
        draft.campaignInProgress.rooms[testRoomId].items[scrollId] =
          scrollWith(from);
      }),
      setSelectedItemsInRoom({
        selection: [{ jsonItemId: scrollId, whichEditorGhost: undefined }],
      }),
    );

    const state1AfterEditing = reduceLevelEditorActions(
      state0WithScrollSelected,
      setSelectedScrollsConfig({ scrollConfig: to, timestamp: 0 }),
    );
    expect(
      selectCurrentCommittedRoomJsonFromLevelEditorState(state1AfterEditing)
        .items[scrollId],
    ).toEqual<EditorJsonItemUnion>(scrollWith(to));

    const state2AfterUndo = reduceLevelEditorActions(
      state1AfterEditing,
      undo(),
    );
    expect(
      selectCurrentCommittedRoomJsonFromLevelEditorState(state2AfterUndo).items[
        scrollId
      ],
    ).toEqual<EditorJsonItemUnion>(scrollWith(from));
  },
);
