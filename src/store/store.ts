import {
  combineSlices,
  configureStore,
  type EnhancedStore,
  type ThunkAction,
  type UnknownAction,
} from "@reduxjs/toolkit";
import { useSelector } from "react-redux";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";

import {
  roomPreviewsApi,
  type StateWithRoomPreviews,
} from "../editor/roomPreview/roomPreviewsApiSlice";
import {
  editorSaveSlice,
  type EditorSaveSliceAction,
  type EditorSaveState,
} from "../editor/slice/editorSaveSlice";
import type {
  LevelEditorSliceAction,
  LevelEditorState,
} from "../editor/slice/levelEditorSlice";
import type {
  StoreActionOf,
  StoreEnhancersOf,
} from "../utils/redux/EnhancedStoreTypeHelpers";
import { listenerMiddleware } from "./listenerMiddleware";
/**
 * note that levelEditorPersistedReducer should be tree-shaken out if VITE_APP === "editor" since it is not listed
 * as having side-effects - if the editor is brought into the game, this is an error.
 */
import { levelEditorPersistedReducer } from "./persist/levelEditorPersist";
import { migrateLegacySavedGames } from "./persist/migrateLegacySavedGames";
import {
  campaignsApiPersistedReducer,
  savedGamesPersistedReducer,
  smoothingPersistedReducer,
  spritesheetOverridePersistedReducer,
  userSettingsPersistedReducer,
} from "./persist/persist";
import { recentActionsMiddleware } from "./recentActions";
import { reportUncaughtErrorsToStore } from "./reportUncaughtErrorsToStore";
import { authApi, type StateWithAuth } from "./slices/auth/authApiSlice";
import { campaignsApi } from "./slices/campaigns/campaignsApiSlice";
import { debugSlice } from "./slices/debug/debugSlice";
import { errorsSlice } from "./slices/errors/errorsSlice";
import { fontsApi } from "./slices/fonts/fontsApiSlice";
import { registerFontsListeners } from "./slices/fonts/fontsListeners";
import { gameInPlaySlice } from "./slices/gameInPlay/gameInPlaySlice";
import { registerGameMenusListeners } from "./slices/gameMenus/gameMenusListeners";
import { gameMenusSlice } from "./slices/gameMenus/gameMenusSlice";
import { playMenuSoundsOnStoreChanges } from "./slices/gameMenus/playMenuSoundsOnStoreChanges";
import { gamepadsSlice } from "./slices/gamepads/gamepadsSlice";
import { githubApi } from "./slices/github/githubApiSlice";
import { registerSavedGamesListeners } from "./slices/savedGames/savedGamesListeners";
import { savedGamesSlice } from "./slices/savedGames/savedGamesSlice";
import { smoothingSlice } from "./slices/smoothing/smoothingSlice";
import { soundsApi } from "./slices/sounds/soundsApiSlice";
import { spritesheetArtApi } from "./slices/spritesheetArt/spritesheetArtApiSlice";
import { spritesheetOverrideSlice } from "./slices/spritesheetOverride/spritesheetOverrideSlice";
import { upscaleSlice } from "./slices/upscale/upscaleSlice";
import { userSettingsSlice } from "./slices/userSettings/userSettingsSlice";

// Run BEFORE building the store so persistReducer's initial read picks up the
// migrated key.
migrateLegacySavedGames();

const appReducer = combineSlices({
  [userSettingsSlice.reducerPath]: userSettingsPersistedReducer,

  [upscaleSlice.reducerPath]: upscaleSlice.reducer,

  [soundsApi.slice.reducerPath]: soundsApi.slice.reducer,

  [fontsApi.slice.reducerPath]: fontsApi.slice.reducer,

  [spritesheetArtApi.slice.reducerPath]: spritesheetArtApi.slice.reducer,

  [errorsSlice.reducerPath]: errorsSlice.reducer,

  [campaignsApi.slice.reducerPath]: campaignsApiPersistedReducer,

  [githubApi.slice.reducerPath]: githubApi.slice.reducer,

  ...(import.meta.env.VITE_APP === "editor" ?
    {
      // editor-specific, not loaded into the game:
      levelEditor: levelEditorPersistedReducer,
      [authApi.slice.reducerPath]: authApi.slice.reducer,
      [editorSaveSlice.reducerPath]: editorSaveSlice.reducer,
      [roomPreviewsApi.slice.reducerPath]: roomPreviewsApi.slice.reducer,
    }
  : {
      // game-specific, not loaded into the editors:
      [spritesheetOverrideSlice.reducerPath]:
        spritesheetOverridePersistedReducer,
      [gameInPlaySlice.reducerPath]: gameInPlaySlice.reducer,
      [savedGamesSlice.reducerPath]: savedGamesPersistedReducer,
      [gameMenusSlice.reducerPath]: gameMenusSlice.reducer,
      [smoothingSlice.reducerPath]: smoothingPersistedReducer,
      [debugSlice.reducerPath]: debugSlice.reducer,
      [gamepadsSlice.reducerPath]: gamepadsSlice.reducer,
    }),
});

const rootReducer = (
  state: ReturnType<typeof appReducer> | undefined,
  action: UnknownAction,
) => {
  // a special reducer that puts the store back to its initial state
  if (action.type === "@@_RESET_FOR_TESTS") {
    return appReducer(undefined, action); // reset state
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    })
      .prepend(listenerMiddleware.middleware)
      .concat(import.meta.env.DEV ? [recentActionsMiddleware] : []),
});

if (
  import.meta.env.MODE === "visual-regression" &&
  typeof window !== "undefined"
) {
  window._e2e_store = store;
}

registerFontsListeners();
if (import.meta.env.VITE_APP !== "editor") {
  playMenuSoundsOnStoreChanges();
  registerSavedGamesListeners();
  registerGameMenusListeners();
}
if (typeof window !== "undefined") {
  reportUncaughtErrorsToStore(store);
}

export const persistor = persistStore(store);

export type AppStore = typeof store;

/** game (not editor) state */
export type GameRootState = Omit<
  ReturnType<typeof store.getState>,
  "_persist" | "auth" | "editorSave" | "levelEditor" | "roomPreviews"
>;

/** editor state */
export type EditorRootState = GameRootState & {
  auth: StateWithAuth["auth"];
  levelEditor: LevelEditorState;
  editorSave: EditorSaveState;
  roomPreviews: StateWithRoomPreviews["roomPreviews"];
};

export type AppDispatch = typeof store.dispatch;

/**
 * Reusable thunk type — saves writing `ThunkAction<R, RootState, unknown,
 * UnknownAction>` at every callsite. Per Redux docs convention.
 *
 * https://redux.js.org/usage/usage-with-typescript#type-checking-redux-thunks
 */
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  GameRootState,
  unknown,
  UnknownAction
>;

export type EditorThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  EditorRootState,
  unknown,
  EditorSaveSliceAction | LevelEditorSliceAction
>;

export const editorStore = store as EnhancedStore<
  EditorRootState,
  EditorSaveSliceAction | LevelEditorSliceAction | StoreActionOf<typeof store>,
  StoreEnhancersOf<typeof store>
>;

export type EditorAppStore = typeof editorStore;

export const useEditorAppSelector = useSelector.withTypes<EditorRootState>();
