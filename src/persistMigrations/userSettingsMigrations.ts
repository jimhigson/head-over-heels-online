import { createMigrate } from "redux-persist";
import type { UnknownRecord } from "type-fest";

import type {
  OnScreenControlsSetting,
  PokesEnabled,
} from "../store/slices/userSettings/userSettingsSlice";

/**
 * the userSettings slice's schema migrations, by the persist version that
 * introduced each
 */
export const userSettingsMigrations = createMigrate({
  // v23: move poke fields into pokesEnabled and rename
  23(state) {
    if (!state) {
      return state;
    }
    const { userSettings, ...otherSliceState } = state as UnknownRecord;
    const us = userSettings as undefined | UnknownRecord;
    if (!us) {
      return state;
    }
    // old names:
    const { infiniteLivesPoke, infiniteDoughnutsPoke, ...usRest } = us;
    return {
      ...otherSliceState,
      userSettings: {
        ...usRest,
        pokesEnabled: {
          // new names:
          infiniteLives: infiniteLivesPoke as boolean,
          infiniteDoughnuts: infiniteDoughnutsPoke as boolean,
        } satisfies PokesEnabled,
      },
    } as unknown as typeof state;
  },
  28(state) {
    const { userSettings } = state as unknown as {
      userSettings: {
        displaySettings: { sprites?: unknown };
        onScreenControls?: unknown;
      };
    };
    // the sprites option became a spritesheet name - drop the old object
    if (typeof userSettings.displaySettings.sprites !== "string") {
      delete userSettings.displaySettings.sprites;
    }
    // onScreenControls went from a boolean to a three-way setting
    if (typeof userSettings.onScreenControls === "boolean") {
      userSettings.onScreenControls = (
        userSettings.onScreenControls ? "on" : (
          "off"
        )) satisfies OnScreenControlsSetting;
    }
    return state;
  },
});
