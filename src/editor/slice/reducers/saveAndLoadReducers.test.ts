import { current, produce } from "immer";
import { expect, test } from "vitest";

import { campaignFormatVersion } from "../../../model/modelTypes";
import {
  changeRoomColour,
  localCampaignMigrated,
  selectCampaignHasUnsavedChanges,
} from "../levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  reduceLevelEditorActions,
  testRoomId,
} from "./__test__/storeStates";

test("migrating the locally kept campaign brings it to the current format", () => {
  const state0LocalCampaignFromBeforeFormats = produce(
    editorStateWithOneRoomWithNoItems,
    (draftState) => {
      draftState.campaignInProgress.formatVersion = null;
    },
  );

  const state1AfterMigrating = reduceLevelEditorActions(
    state0LocalCampaignFromBeforeFormats,
    localCampaignMigrated(),
  );

  expect(state1AfterMigrating.campaignInProgress.formatVersion).toBe(
    campaignFormatVersion,
  );
});

test("migrating the locally kept campaign empties the undo history, as it changes every room", () => {
  const state0WithHistory = reduceLevelEditorActions(
    editorStateWithOneRoomWithNoItems,
    changeRoomColour({ colour: { hue: "white" }, timestamp: 0 }),
  );

  const state1AfterMigrating = reduceLevelEditorActions(
    state0WithHistory,
    localCampaignMigrated(),
  );

  expect(state1AfterMigrating.history).toEqual({});
});

test("migrating the locally kept campaign migrates its rooms", () => {
  const state0LocalRoomWithId = produce(
    editorStateWithOneRoomWithNoItems,
    (draftState) => {
      draftState.campaignInProgress.formatVersion = 1;
      // rooms held their own id before format 2:
      Object.assign(draftState.campaignInProgress.rooms[testRoomId], {
        id: testRoomId,
      });
    },
  );

  const state1AfterMigrating = reduceLevelEditorActions(
    state0LocalRoomWithId,
    localCampaignMigrated(),
  );

  expect(
    state1AfterMigrating.campaignInProgress.rooms[testRoomId],
  ).not.toHaveProperty("id");
});

test("migrating the locally kept campaign leaves its copy of what is in the db alone, so there is something to save", () => {
  const state0SavedInFormat1 = produce(
    editorStateWithOneRoomWithNoItems,
    (draftState) => {
      draftState.campaignInProgress.formatVersion = 1;
      draftState.remoteCampaign = structuredClone(
        current(draftState.campaignInProgress),
      );
    },
  );

  const state1AfterMigrating = reduceLevelEditorActions(
    state0SavedInFormat1,
    localCampaignMigrated(),
  );

  expect(
    [state0SavedInFormat1, state1AfterMigrating].map((levelEditor) =>
      selectCampaignHasUnsavedChanges({ levelEditor }),
    ),
  ).toEqual([false, true]);
  expect(state1AfterMigrating.remoteCampaign).toBe(
    state0SavedInFormat1.remoteCampaign,
  );
});
