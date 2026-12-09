import { editorStore } from "../store/store";
import { openPlaytest, playtestUrl } from "./playtestUrl";
import {
  commitPendingNudge,
  selectPlaytestOptions,
  setPlaytestOptions,
} from "./slice/levelEditorSlice";

/** play the campaign in the game, with the editor's playtest options */
export const playtest = async () => {
  // nudges still being previewed are played too:
  editorStore.dispatch(commitPendingNudge());
  const state = editorStore.getState();
  openPlaytest(await playtestUrl(state, selectPlaytestOptions(state)));
};

/**
 * play the campaign in the given game, which playtests open in from then on
 */
export const playtestAt = (baseUrl: string) => {
  editorStore.dispatch(setPlaytestOptions({ baseUrl }));
  return playtest();
};
