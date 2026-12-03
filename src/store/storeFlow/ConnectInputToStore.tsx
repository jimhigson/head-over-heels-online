import { useHoldOnWindowHidden } from "./useHoldOnWindowHidden";
import { useSaveGameOnUnload } from "./useSaveGameOnUnload";
import { useTrackGamepadConnections } from "./useTrackGamepadConnections";
import { useUniversalKeys } from "./useUniversalKeys";

export const ConnectInputToStore = () => {
  useUniversalKeys();
  useHoldOnWindowHidden();
  useSaveGameOnUnload();
  useTrackGamepadConnections();
  return null;
};
