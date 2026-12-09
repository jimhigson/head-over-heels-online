import { editorStore } from "../store/store";
import { PlaytestCustomUrlDialog } from "./editorDialogs/PlaytestCustomUrlDialog";
import { playtestAt } from "./playtest";
import { localGameUrl } from "./playtestGameUrls";
import {
  selectPlaytestOptions,
  setPlaytestOptions,
} from "./slice/levelEditorSlice";
import { showDialog } from "./toolbar/showDialog";

/**
 * ask for a game's url and play the campaign there, keeping the url to offer
 * next time
 */
export const playtestAtCustomUrl = async () => {
  const maybeBaseUrl = await showDialog<string | undefined>((settle) => (
    <PlaytestCustomUrlDialog
      initialUrl={
        selectPlaytestOptions(editorStore.getState()).customBaseUrl ??
        localGameUrl
      }
      onGo={settle}
      onCancel={() => settle(undefined)}
    />
  ));
  if (maybeBaseUrl === undefined) {
    return;
  }
  editorStore.dispatch(setPlaytestOptions({ customBaseUrl: maybeBaseUrl }));
  await playtestAt(maybeBaseUrl);
};
