import type { PersistedState } from "redux-persist";
import type { UnknownRecord } from "type-fest";

/**
 * lift each save's gameInPlay to the root of the save, from the legacy
 * store.gameMenus.gameInPlay / store.gameInPlay.gameInPlay nesting.
 *
 * Needed for saves from v22 (released April 2026) and earlier.
 */
export const migrateSavedGamesTo23 = (
  state: PersistedState,
): PersistedState => {
  if (!state) {
    return state;
  }
  const saves = (state as UnknownRecord).saves as
    Record<string, UnknownRecord> | undefined;
  if (!saves) {
    return state;
  }
  for (const save of Object.values(saves)) {
    const store = save.store as Record<string, UnknownRecord> | undefined;
    if (!store) {
      continue;
    }
    const legacyInner =
      store.gameInPlay?.gameInPlay ?? store.gameMenus?.gameInPlay;
    if (legacyInner !== undefined) {
      save.gameInPlay = legacyInner;
      delete save.store;
    }
  }
  return state;
};
