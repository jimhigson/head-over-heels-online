import { combineSlices, configureStore } from "@reduxjs/toolkit";
import type { User } from "@supabase/supabase-js";
import { produce } from "immer";
import { beforeEach, expect, test, vi } from "vitest";

import { columnarEncode } from "../../columnar/encoder";
import type { SaveFailure } from "../../db/campaign";
import {
  type Campaign,
  campaignFormatVersion,
  latestCampaignVersion,
} from "../../model/modelTypes";
import { authApi, loggedOut } from "../../store/slices/auth/authApiSlice";
import { loadCampaignFromApi } from "../../store/slices/campaigns/campaignApiHelpers";
import type { CampaignInStore } from "../../store/slices/campaigns/CampaignInStore";
import {
  loadCampaignsLatestVersionNumber,
  postCampaignsByLocator,
} from "../../store/slices/campaigns/campaignsApi";
import type {
  EditorAppStore,
  EditorRootState,
  EditorThunk,
} from "../../store/store";
import { compressObject } from "../../utils/compressObject";
import {
  editorSaveSlice,
  initialEditorSaveState,
  migrationConfirmationShown,
  selectEditorSaveDialog,
} from "./editorSaveSlice";
import {
  campaignLoaded,
  changeRoomColour,
  levelEditorSlice,
  type LevelEditorSliceAction,
  type LevelEditorState,
  selectCampaignHasUnsavedChanges,
} from "./levelEditorSlice";
import {
  editorStateWithOneRoomWithNoItems,
  testRoomId,
} from "./reducers/__test__/storeStates";
import {
  campaignMigrationConfirmedThunk,
  failedSaveRetriedThunk,
  latestVersionLoadedInsteadOfSaving,
  revertPressed,
  type SaveAsResult,
  saveAsSubmitted,
  saveCampaign,
  saveCampaignAs,
  type SaveResult,
} from "./saveAndLoadCampaignThunks";

vi.mock("../../store/slices/campaigns/campaignApiHelpers", () => ({
  loadCampaignFromApi: vi.fn(),
}));

vi.mock("../../store/slices/campaigns/campaignsApi", () => ({
  postCampaignsByLocator: vi.fn(),
  loadCampaignsLatestVersionNumber: vi.fn(),
}));

const mockLoadCampaignFromApi = vi.mocked(loadCampaignFromApi);
const mockLoadLatestVersionNumber = vi.mocked(loadCampaignsLatestVersionNumber);
const mockPostCampaign = vi.mocked(postCampaignsByLocator);

const authStateLoggedIn = authApi.slice.reducer(
  undefined,
  authApi.slice.actions.dataLoaded({
    endpoint: "currentUser",
    args: undefined,
    // matches editorStateWithOneRoomWithNoItems's locator userId
    data: { id: "testUserId" } as User,
  }),
);

/**
 * run a thunk against a real slice reducer: dispatched actions are recorded and
 * reduced so nested thunks (saveCampaign) see state updated by earlier dispatches
 */
const runThunk = async <T>(
  initialState: LevelEditorState,
  thunk: (
    dispatch: (actionOrThunk: unknown) => unknown,
    getState: () => EditorRootState,
  ) => Promise<T>,
  auth: EditorRootState["auth"] = authStateLoggedIn,
) => {
  let sliceState = initialState;
  let editorSaveState = initialEditorSaveState;
  const dispatched: Array<LevelEditorSliceAction> = [];
  const getState = () =>
    ({
      auth,
      levelEditor: sliceState,
      editorSave: editorSaveState,
    }) as EditorRootState;
  const dispatch = (actionOrThunk: unknown): unknown => {
    if (typeof actionOrThunk === "function") {
      return actionOrThunk(dispatch, getState);
    }
    const action = actionOrThunk as LevelEditorSliceAction;
    dispatched.push(action);
    sliceState = levelEditorSlice.reducer(sliceState, action);
    editorSaveState = editorSaveSlice.reducer(editorSaveState, action);
    return action;
  };
  const result = await thunk(dispatch, getState);
  return { result, dispatched, finalState: () => sliceState };
};

const state0AtVersion7 = produce(editorStateWithOneRoomWithNoItems, (draft) => {
  // as if loaded from the db, although this fake campaign is only local:
  draft.campaignInProgress.locator = {
    type: "db",
    userId: "testUserId",
    campaignName: "testCampaign",
    version: 7,
  };
});

beforeEach(() => {
  mockPostCampaign.mockReset();
  mockLoadLatestVersionNumber.mockReset();
  mockLoadCampaignFromApi.mockReset();
});

test("save-as a never-saved name saves without a lease (the original false-conflict bug)", async () => {
  const savedCampaign = {
    type: "campaignDbRowDao",
    campaignDbRowDao: {
      created_by: "testUserId",
      data: "compressed",
      format_version: campaignFormatVersion,
      name: "aFreshName",
      published: false,
      version: 1,
    },
  } satisfies CampaignInStore;
  mockLoadLatestVersionNumber.mockResolvedValue({
    status: "fulfilled",
    value: 0,
  });
  mockPostCampaign.mockResolvedValue({
    status: "fulfilled",
    value: savedCampaign,
  });

  const { result } = await runThunk(state0AtVersion7, (dispatch, getState) =>
    saveCampaignAs({ campaignName: "aFreshName", publish: false })(
      dispatch as Parameters<ReturnType<typeof saveCampaignAs>>[0],
      getState,
      undefined,
    ),
  );

  expect(result).toEqual({
    needsConfirmation: false,
    saveResult: { status: "fulfilled", value: savedCampaign },
  });
  expect(mockPostCampaign).toHaveBeenCalledWith(
    {
      type: "db",
      campaignName: "aFreshName",
      userId: "testUserId",
      version: latestCampaignVersion,
    },
    expect.objectContaining({ baseVersion: null, force: false }),
  );
});

test("save-as onto an existing name asks for confirmation without mutating state", async () => {
  mockLoadLatestVersionNumber.mockResolvedValue({
    status: "fulfilled",
    value: 18,
  });

  const { result, finalState } = await runThunk(
    state0AtVersion7,
    (dispatch, getState) =>
      saveCampaignAs({ campaignName: "existingName", publish: false })(
        dispatch as Parameters<ReturnType<typeof saveCampaignAs>>[0],
        getState,
        undefined,
      ),
  );

  expect(result).toEqual({ needsConfirmation: true, latest: 18 });
  expect(finalState()).toBe(state0AtVersion7);
  expect(mockPostCampaign).not.toHaveBeenCalled();
});

test("confirmed save-as onto an existing name leases against the fetched latest", async () => {
  const savedCampaign = {
    type: "campaignDbRowDao",
    campaignDbRowDao: {
      created_by: "testUserId",
      data: "compressed",
      format_version: campaignFormatVersion,
      name: "existingName",
      published: false,
      version: 19,
    },
  } satisfies CampaignInStore;
  mockLoadLatestVersionNumber.mockResolvedValue({
    status: "fulfilled",
    value: 18,
  });
  mockPostCampaign.mockResolvedValue({
    status: "fulfilled",
    value: savedCampaign,
  });

  const { result } = await runThunk(state0AtVersion7, (dispatch, getState) =>
    saveCampaignAs({
      campaignName: "existingName",
      publish: false,
      overwriteConfirmed: true,
    })(
      dispatch as Parameters<ReturnType<typeof saveCampaignAs>>[0],
      getState,
      undefined,
    ),
  );

  expect(result).toEqual({
    needsConfirmation: false,
    saveResult: { status: "fulfilled", value: savedCampaign },
  });
  expect(mockPostCampaign).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ baseVersion: 18, force: false }),
  );
});

test("save-as with the name unchanged is a plain save keeping the existing lease", async () => {
  const savedCampaign = {
    type: "campaignDbRowDao",
    campaignDbRowDao: {
      created_by: "testUserId",
      data: "compressed",
      format_version: campaignFormatVersion,
      name: "testCampaign",
      published: true,
      version: 8,
    },
  } satisfies CampaignInStore;
  mockPostCampaign.mockResolvedValue({
    status: "fulfilled",
    value: savedCampaign,
  });

  const { result } = await runThunk(state0AtVersion7, (dispatch, getState) =>
    saveCampaignAs({ campaignName: "testCampaign", publish: true })(
      dispatch as Parameters<ReturnType<typeof saveCampaignAs>>[0],
      getState,
      undefined,
    ),
  );

  expect(result).toEqual({
    needsConfirmation: false,
    saveResult: { status: "fulfilled", value: savedCampaign },
  });
  expect(mockLoadLatestVersionNumber).not.toHaveBeenCalled();
  expect(mockPostCampaign).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ baseVersion: 7, force: false }),
  );
});

test("a refused save gives the reason, and leaves the version as it was", async () => {
  const conflict: SaveFailure = {
    type: "conflict",
    latest: 9,
    message: "stale_base_version: expected latest 7, found 9",
  };
  mockPostCampaign.mockResolvedValue({
    status: "rejected",
    reason: conflict,
  });

  const { result, finalState } = await runThunk(
    state0AtVersion7,
    (dispatch, getState) =>
      saveCampaign()(
        dispatch as Parameters<ReturnType<typeof saveCampaign>>[0],
        getState,
        undefined,
      ),
  );

  expect([result, finalState().campaignInProgress.locator]).toEqual([
    { status: "rejected", reason: conflict },
    state0AtVersion7.campaignInProgress.locator,
  ]);
});

test.for([
  { name: "saving", thunk: saveCampaign() },
  {
    name: "saving as",
    thunk: saveCampaignAs({ campaignName: "aFreshName", publish: false }),
  },
])(
  "$name a campaign that isn't migrated yet throws, and saves and changes nothing",
  async ({ thunk }) => {
    mockPostCampaign.mockClear();
    const editorStore = configureStore({
      reducer: combineSlices(levelEditorSlice, editorSaveSlice),
      preloadedState: {
        levelEditor: produce(state0AtVersion7, (draft) => {
          draft.campaignInProgress.formatVersion = 1;
        }),
      },
    }) as unknown as EditorAppStore;
    const stateBefore = editorStore.getState();

    await expect(
      editorStore.dispatch(thunk as ReturnType<typeof saveCampaign>),
    ).rejects.toThrow("can't be saved until it is migrated");

    expect(mockPostCampaign).not.toHaveBeenCalled();
    expect(editorStore.getState()).toBe(stateBefore);
  },
);

test("agreeing to migrate a campaign closes the dialog and opens the campaign, migrated to the current format", () => {
  const editorStore = configureStore({
    reducer: combineSlices(levelEditorSlice, editorSaveSlice),
  }) as unknown as EditorAppStore;
  const campaignInFormat1 = produce(
    editorStateWithOneRoomWithNoItems.campaignInProgress,
    (draftCampaign) => {
      draftCampaign.formatVersion = 1;
      // rooms held their own id before format 2:
      Object.assign(draftCampaign.rooms[testRoomId], { id: testRoomId });
    },
  );
  editorStore.dispatch(migrationConfirmationShown(campaignInFormat1));

  editorStore.dispatch(campaignMigrationConfirmedThunk());

  const state = editorStore.getState();
  expect(selectEditorSaveDialog(state)).toBeNull();
  expect(state.levelEditor.campaignInProgress).toEqual(
    editorStateWithOneRoomWithNoItems.campaignInProgress,
  );
  // what is in the db isn't migrated, so there is something to save:
  expect(state.levelEditor.remoteCampaign).toEqual(campaignInFormat1);
  expect(selectCampaignHasUnsavedChanges(state)).toBe(true);
});

test("reverting a campaign that was migrated on opening migrates it again without asking", async () => {
  const editorStore = configureStore({
    reducer: combineSlices(levelEditorSlice, editorSaveSlice),
  }) as unknown as EditorAppStore;
  const campaignInFormat1 = produce(
    editorStateWithOneRoomWithNoItems.campaignInProgress,
    (draftCampaign) => {
      draftCampaign.formatVersion = 1;
      // rooms held their own id before format 2:
      Object.assign(draftCampaign.rooms[testRoomId], { id: testRoomId });
    },
  );
  editorStore.dispatch(migrationConfirmationShown(campaignInFormat1));
  editorStore.dispatch(campaignMigrationConfirmedThunk());
  editorStore.dispatch(
    changeRoomColour({ colour: { shade: "dimmed" }, timestamp: 0 }),
  );
  // it hasn't been saved, so is still in the older format in the db:
  vi.mocked(loadCampaignFromApi).mockResolvedValue({
    status: "fulfilled",
    value: campaignInFormat1 as Campaign<string>,
  });

  await editorStore.dispatch(revertPressed());

  const state = editorStore.getState();
  expect(selectEditorSaveDialog(state)).toBeNull();
  expect(state.levelEditor.campaignInProgress).toEqual(
    editorStateWithOneRoomWithNoItems.campaignInProgress,
  );
  expect(state.levelEditor.remoteCampaign).toEqual(campaignInFormat1);
});

test("a failed save of someone else’s campaign leaves it as theirs", async () => {
  const authStateOfAnotherUser = authApi.slice.reducer(
    undefined,
    authApi.slice.actions.dataLoaded({
      endpoint: "currentUser",
      args: undefined,
      data: { id: "anotherUserId" } as User,
    }),
  );
  mockPostCampaign.mockResolvedValue({
    status: "rejected",
    reason: { type: "network", message: "unreachable" },
  });

  const { finalState } = await runThunk(
    state0AtVersion7,
    (dispatch, getState) =>
      saveCampaign()(
        dispatch as Parameters<ReturnType<typeof saveCampaign>>[0],
        getState,
        undefined,
      ),
    authStateOfAnotherUser,
  );

  expect(finalState().campaignInProgress.locator).toEqual(
    state0AtVersion7.campaignInProgress.locator,
  );
});

test("a failed save-as leaves the campaign as it was", async () => {
  mockLoadLatestVersionNumber.mockResolvedValue({
    status: "fulfilled",
    value: 0,
  });
  mockPostCampaign.mockResolvedValue({
    status: "rejected",
    reason: { type: "network", message: "unreachable" },
  });

  const { finalState } = await runThunk(
    state0AtVersion7,
    (dispatch, getState) =>
      saveCampaignAs({ campaignName: "aFreshName", publish: true })(
        dispatch as Parameters<ReturnType<typeof saveCampaignAs>>[0],
        getState,
        undefined,
      ),
  );

  expect(finalState().campaignInProgress).toEqual(
    state0AtVersion7.campaignInProgress,
  );
});

test("force-saving after a save-as conflicts saves under the new name", async () => {
  mockLoadLatestVersionNumber.mockResolvedValue({
    status: "fulfilled",
    value: 0,
  });
  mockPostCampaign.mockResolvedValue({
    status: "rejected",
    reason: { type: "conflict", latest: 1, message: "stale_base_version" },
  });

  await runThunk(state0AtVersion7, async (dispatch) => {
    await dispatch(
      saveAsSubmitted({ campaignName: "aFreshName", publish: false }),
    );
    // the name has been saved by now:
    mockLoadLatestVersionNumber.mockResolvedValue({
      status: "fulfilled",
      value: 1,
    });
    mockPostCampaign.mockClear();
    await dispatch(failedSaveRetriedThunk({ force: true }));
  });

  expect(mockPostCampaign).toHaveBeenCalledExactlyOnceWith(
    {
      type: "db",
      campaignName: "aFreshName",
      userId: "testUserId",
      version: latestCampaignVersion,
    },
    expect.objectContaining({ force: true }),
  );
});

test("loading the latest after a save-as conflicts loads the campaign of the new name", async () => {
  mockLoadLatestVersionNumber.mockResolvedValue({
    status: "fulfilled",
    value: 0,
  });
  mockPostCampaign.mockResolvedValue({
    status: "rejected",
    reason: { type: "conflict", latest: 1, message: "stale_base_version" },
  });
  mockLoadCampaignFromApi.mockResolvedValue({ status: "rejected", reason: [] });

  await runThunk(state0AtVersion7, async (dispatch) => {
    await dispatch(
      saveAsSubmitted({ campaignName: "aFreshName", publish: false }),
    );
    await dispatch(latestVersionLoadedInsteadOfSaving());
  });

  expect(mockLoadCampaignFromApi).toHaveBeenCalledExactlyOnceWith(
    {
      type: "db",
      campaignName: "aFreshName",
      userId: "testUserId",
      version: latestCampaignVersion,
    },
    { forceNewRequest: true },
  );
});

test.for<{
  name: string;
  saveAgain: () => EditorThunk<Promise<SaveAsResult | SaveResult>>;
}>([
  { name: "a save", saveAgain: () => saveCampaign({ force: true }) },
  {
    name: "a save-as",
    saveAgain: () =>
      saveCampaignAs({ campaignName: "aFreshName", publish: false }),
  },
])(
  "$name asked for during another save writes nothing, and the first is recorded",
  async ({ saveAgain }) => {
    mockLoadLatestVersionNumber.mockResolvedValue({
      status: "fulfilled",
      value: 0,
    });
    let versionInDb = 7;
    mockPostCampaign.mockImplementation(async ({ campaignName }) => {
      versionInDb++;
      return {
        status: "fulfilled",
        value: {
          type: "campaignDbRowDao",
          campaignDbRowDao: {
            created_by: "testUserId",
            data: "compressed",
            format_version: campaignFormatVersion,
            name: campaignName,
            published: false,
            version: versionInDb,
          },
        },
      };
    });

    const { finalState } = await runThunk(state0AtVersion7, (dispatch) =>
      Promise.all([
        dispatch(saveCampaign({ force: true })),
        dispatch(saveAgain()),
      ]),
    );

    expect(mockPostCampaign).toHaveBeenCalledOnce();
    expect(finalState().campaignInProgress.locator).toEqual({
      type: "db",
      userId: "testUserId",
      campaignName: "testCampaign",
      version: 8,
    });
  },
);

test("the campaign can be saved again once a save has failed", async () => {
  mockPostCampaign.mockResolvedValue({
    status: "rejected",
    reason: { type: "network", message: "unreachable" },
  });

  await runThunk(state0AtVersion7, async (dispatch) => {
    await dispatch(saveCampaign());
    await dispatch(saveCampaign());
  });

  expect(mockPostCampaign).toHaveBeenCalledTimes(2);
});

test("a campaign opened during a save keeps its own locator", async () => {
  const { campaignInProgress: campaignOpenedDuringSave } = produce(
    state0AtVersion7,
    (draft) => {
      draft.campaignInProgress.locator = {
        type: "db",
        userId: "testUserId",
        campaignName: "openedDuringTheSave",
        version: 7,
      };
    },
  );

  const { finalState } = await runThunk(state0AtVersion7, async (dispatch) => {
    mockPostCampaign.mockImplementation(async () => {
      dispatch(
        campaignLoaded({
          campaign: campaignOpenedDuringSave,
          remoteCampaign: campaignOpenedDuringSave,
        }),
      );
      return {
        status: "fulfilled",
        value: {
          type: "campaignDbRowDao",
          campaignDbRowDao: {
            created_by: "testUserId",
            data: "compressed",
            format_version: campaignFormatVersion,
            name: "testCampaign",
            published: false,
            version: 8,
          },
        },
      };
    });
    await dispatch(saveCampaign());
  });

  expect(finalState().campaignInProgress.locator).toEqual(
    campaignOpenedDuringSave.locator,
  );
});

test.for([
  { name: "is unsaved if edited during the save", editDuringSave: true },
  { name: "has nothing unsaved if left alone", editDuringSave: false },
])("after saving, the campaign $name", async ({ editDuringSave }) => {
  const { finalState } = await runThunk(state0AtVersion7, async (dispatch) => {
    mockPostCampaign.mockImplementation(async () => {
      if (editDuringSave) {
        dispatch(
          changeRoomColour({ colour: { shade: "dimmed" }, timestamp: 0 }),
        );
      }
      return {
        status: "fulfilled",
        value: {
          type: "campaignDbRowDao",
          campaignDbRowDao: {
            created_by: "testUserId",
            data: "compressed",
            format_version: campaignFormatVersion,
            name: "testCampaign",
            published: false,
            version: 8,
          },
        },
      };
    });
    await dispatch(saveCampaign());
  });

  expect(selectCampaignHasUnsavedChanges({ levelEditor: finalState() })).toBe(
    editDuringSave,
  );
});

test.for<{
  name: string;
  save: () => EditorThunk<Promise<SaveAsResult | SaveResult>>;
}>([
  { name: "saving", save: () => saveCampaign() },
  {
    name: "saving as another name",
    save: () => saveCampaignAs({ campaignName: "aFreshName", publish: false }),
  },
])(
  "$name saves the campaign that was open when it was asked for",
  async ({ save }) => {
    const { campaignInProgress: campaignOpenedDuringSave } = produce(
      state0AtVersion7,
      ({ campaignInProgress }) => {
        campaignInProgress.locator = {
          type: "db",
          userId: "testUserId",
          campaignName: "openedDuringTheSave",
          version: 3,
        };
        campaignInProgress.rooms[testRoomId].color = {
          hue: "magenta",
          shade: "dimmed",
        };
      },
    );
    mockLoadLatestVersionNumber.mockResolvedValue({
      status: "fulfilled",
      value: 0,
    });
    mockPostCampaign.mockResolvedValue({
      status: "rejected",
      reason: { type: "network", message: "unreachable" },
    });

    await runThunk(state0AtVersion7, async (dispatch) => {
      const saving = dispatch(save());
      dispatch(
        campaignLoaded({
          campaign: campaignOpenedDuringSave,
          remoteCampaign: campaignOpenedDuringSave,
        }),
      );
      await saving;
    });

    const [[, { data: savedRooms }]] = mockPostCampaign.mock.calls;
    expect(savedRooms).toEqual(
      await compressObject(
        columnarEncode(state0AtVersion7.campaignInProgress.rooms),
      ),
    );
  },
);

test.for<{
  name: string;
  save: () => EditorThunk<Promise<SaveAsResult | SaveResult>>;
  expectedResult: SaveAsResult | SaveResult;
}>([
  {
    name: "saving",
    save: () => saveCampaign(),
    expectedResult: {
      status: "rejected",
      reason: { type: "auth", message: "You are not signed in" },
    },
  },
  {
    name: "saving as another name",
    save: () => saveCampaignAs({ campaignName: "aFreshName", publish: false }),
    expectedResult: {
      needsConfirmation: false,
      saveResult: {
        status: "rejected",
        reason: { type: "auth", message: "You are not signed in" },
      },
    },
  },
])(
  "$name writes nothing if nobody is signed in",
  async ({ save, expectedResult }) => {
    const { result } = await runThunk(
      state0AtVersion7,
      (dispatch) => dispatch(save()) as Promise<SaveAsResult | SaveResult>,
      authApi.slice.reducer(authStateLoggedIn, loggedOut()),
    );

    expect(result).toEqual(expectedResult);
    expect(mockPostCampaign).not.toHaveBeenCalled();
  },
);
