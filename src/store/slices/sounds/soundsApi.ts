import type { ApiResult } from "../../../utils/redux/api/createRequestThunks";
import { store } from "../../store";
import {
  type LoadedTogetherSoundCategory,
  soundCategories,
  soundsApi,
} from "./soundsApiSlice";

export const { loadSoundsById } = soundsApi.bindToStore(store);

/**
 * loads every sound in the category that isn't loaded yet. Fails if any of them
 * can't be loaded
 */
export const loadSoundCategory = async (
  category: LoadedTogetherSoundCategory,
): Promise<ApiResult<AudioBuffer[]>> => {
  const soundResults = await Promise.all(
    soundCategories[category].map((soundId) => loadSoundsById({ soundId })),
  );
  const buffers: AudioBuffer[] = [];
  for (const soundResult of soundResults) {
    if (soundResult.status === "rejected") {
      return soundResult;
    }
    buffers.push(soundResult.value);
  }
  return { status: "fulfilled", value: buffers };
};
