import { produce } from "immer";
import { expect, test } from "vitest";

import { campaignFormatVersion } from "../../../model/modelTypes";
import { localCampaignMigrated } from "../levelEditorSlice";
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
