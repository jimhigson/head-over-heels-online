import type { Promisable } from "type-fest";

import type { ExportedSoundId } from "../../_generated/sfxdex/soundIds";
import { loadSoundsById } from "../../store/slices/sounds/soundsApi";
import {
  selectIsSoundLoaded,
  selectLoadedSound,
} from "../../store/slices/sounds/soundsApiSlice";
import { store } from "../../store/store";
import { dataOrThrow } from "../../utils/redux/api/dataOrThrow";

// the async part, so we can use await in soundAsap but still return
// a non-promise sometimes
const loadAndPlay = async (
  soundId: ExportedSoundId,
  play: (buffer: AudioBuffer) => void,
): Promise<AudioBuffer> => {
  const buffer = dataOrThrow(
    await loadSoundsById({ soundId }),
    `could not load sound ${soundId}`,
  );
  play(buffer);
  return buffer;
};

/**
 * plays a sound right away if it is loaded, before returning. If not, loads it
 * and then plays it. Either way, returns the AudioBuffer async
 */
export const soundAsap = (
  soundId: ExportedSoundId,
  play: (buffer: AudioBuffer) => void,
): Promisable<AudioBuffer> => {
  if (selectIsSoundLoaded(store.getState(), soundId)) {
    const buffer = selectLoadedSound(store.getState(), soundId);
    play(buffer);
    return buffer;
  }
  return loadAndPlay(soundId, play);
};
