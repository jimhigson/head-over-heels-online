import { itemBehaviourKey } from "../model/itemInPlay/ItemInPlay";
import type { Campaign } from "../model/modelTypes";
import { roomItemsIterable } from "../model/roomItemsInPlayIterators";
import type { RoomState } from "../model/RoomState";
import { loadSoundsById } from "../store/slices/sounds/soundsApi";
import { selectIsSoundLoaded } from "../store/slices/sounds/soundsApiSlice";
import { store } from "../store/store";
import { dataOrThrow } from "../utils/redux/api/dataOrThrow";

/**
 * starts loading every sound the room's items require or ask to preload. The
 * returned promise waits only for the required sounds; undefined if they are
 * all already loaded
 */
export const ensureRoomSoundsLoaded = <RoomId extends string>(
  room: RoomState<RoomId, string>,
  campaign: Campaign<RoomId>,
): Promise<void> | undefined => {
  const pending: Promise<AudioBuffer>[] = [];

  for (const item of roomItemsIterable(room.items)) {
    const behaviour = item[itemBehaviourKey];
    for (const soundId of behaviour.soundsRequired(item)) {
      if (!selectIsSoundLoaded(store.getState(), soundId)) {
        pending.push(
          loadSoundsById({ soundId }).then((soundResult) =>
            dataOrThrow(soundResult, `could not load sound ${soundId}`),
          ),
        );
      }
    }
    for (const soundId of behaviour.soundsToPreload(item, campaign)) {
      // not waited on - whatever plays it loads it again if not ready by then
      loadSoundsById({ soundId }, { background: true });
    }
  }

  if (pending.length === 0) {
    // nothing needs loading
    return undefined;
  }
  return Promise.all(pending).then(() => undefined);
};
