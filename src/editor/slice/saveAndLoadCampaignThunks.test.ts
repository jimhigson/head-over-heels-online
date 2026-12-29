import { produce } from "immer";
import { expect, test, vi } from "vitest";

import type { SaveFailure } from "../../db/campaign";
import type { CampaignInStore } from "../../store/slices/campaigns/CampaignInStore";
import {
  loadCampaignsLatestVersionNumber,
  postCampaignsByLocator,
} from "../../store/slices/campaigns/campaignsApiSlice";
import type { EditorRootState } from "../../store/store";
import {
  levelEditorSlice,
  type LevelEditorSliceAction,
  type LevelEditorState,
} from "./levelEditorSlice";
import { editorStateWithOneRoomWithNoItems } from "./reducers/__test__/storeStates";
import { saveCampaign, saveCampaignAs } from "./saveAndLoadCampaignThunks";

vi.mock("../../store/slices/campaigns/campaignApiHelpers", () => ({
  loadCampaignFromApi: vi.fn(),
}));

vi.mock(
  import("../../store/slices/campaigns/campaignsApiSlice"),
  async (importOriginal) => ({
    ...(await importOriginal()),
    postCampaignsByLocator: vi.fn(),
    loadCampaignsLatestVersionNumber: vi.fn(),
  }),
);

vi.mock("../../db/supabaseDb.import", () => ({
  importSupabaseDb: async () => ({
    supabaseDb: {
      auth: {
        // matches editorStateWithOneRoomWithNoItems's locator userId
        getUser: async () => ({
          data: { user: { id: "testUserId" } },
          error: null,
        }),
      },
    },
  }),
}));

const mockLoadLatestVersionNumber = vi.mocked(loadCampaignsLatestVersionNumber);
const mockPostCampaign = vi.mocked(postCampaignsByLocator);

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
) => {
  let sliceState = initialState;
  const dispatched: Array<LevelEditorSliceAction> = [];
  const getState = () => ({ levelEditor: sliceState }) as EditorRootState;
  const dispatch = (actionOrThunk: unknown): unknown => {
    if (typeof actionOrThunk === "function") {
      return actionOrThunk(dispatch, getState);
    }
    const action = actionOrThunk as LevelEditorSliceAction;
    dispatched.push(action);
    sliceState = levelEditorSlice.reducer(sliceState, action);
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

test("save-as a never-saved name saves without a lease (the original false-conflict bug)", async () => {
  const savedCampaign = {
    type: "campaignDbRowDao",
    campaignDbRowDao: {
      created_by: "testUserId",
      data: "compressed",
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
    expect.anything(),
    {
      type: "db",
      campaignName: "aFreshName",
      userId: "testUserId",
      version: -1,
    },
    expect.objectContaining({ baseVersion: null, force: false }),
  );
});

test("save-as onto an existing name asks for confirmation without mutating state", async () => {
  mockLoadLatestVersionNumber.mockResolvedValue({
    status: "fulfilled",
    value: 18,
  });
  mockPostCampaign.mockClear();

  const { result, dispatched } = await runThunk(
    state0AtVersion7,
    (dispatch, getState) =>
      saveCampaignAs({ campaignName: "existingName", publish: false })(
        dispatch as Parameters<ReturnType<typeof saveCampaignAs>>[0],
        getState,
        undefined,
      ),
  );

  expect(result).toEqual({ needsConfirmation: true, latest: 18 });
  expect(dispatched).toEqual([]);
  expect(mockPostCampaign).not.toHaveBeenCalled();
});

test("confirmed save-as onto an existing name leases against the fetched latest", async () => {
  const savedCampaign = {
    type: "campaignDbRowDao",
    campaignDbRowDao: {
      created_by: "testUserId",
      data: "compressed",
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
      name: "testCampaign",
      published: true,
      version: 8,
    },
  } satisfies CampaignInStore;
  mockLoadLatestVersionNumber.mockClear();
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
