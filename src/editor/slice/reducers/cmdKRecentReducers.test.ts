import { expect, test } from "vitest";

import {
  cmdKEntryChosen,
  selectCmdKRecentEntryKeys,
} from "../levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
} from "./__test__/storeStates";

test("the most recently chosen entry is first", () => {
  const state1AfterTwoChosen = reduceLevelEditorActions(
    editorStateWithOneRoomWithNoItems,
    cmdKEntryChosen("a"),
    cmdKEntryChosen("b"),
  );

  expect<string[]>(
    selectCmdKRecentEntryKeys({ levelEditor: state1AfterTwoChosen }),
  ).toEqual(["b", "a"]);
});

test("choosing an entry again moves it to the front without repeating it", () => {
  const state1AfterRepeat = reduceLevelEditorActions(
    editorStateWithOneRoomWithNoItems,
    cmdKEntryChosen("a"),
    cmdKEntryChosen("b"),
    cmdKEntryChosen("a"),
  );

  expect<string[]>(
    selectCmdKRecentEntryKeys({ levelEditor: state1AfterRepeat }),
  ).toEqual(["a", "b"]);
});

test("only the last three chosen are kept", () => {
  const state1AfterFour = reduceLevelEditorActions(
    editorStateWithOneRoomWithNoItems,
    cmdKEntryChosen("a"),
    cmdKEntryChosen("b"),
    cmdKEntryChosen("c"),
    cmdKEntryChosen("d"),
  );

  expect<string[]>(
    selectCmdKRecentEntryKeys({ levelEditor: state1AfterFour }),
  ).toEqual(["d", "c", "b"]);
});
