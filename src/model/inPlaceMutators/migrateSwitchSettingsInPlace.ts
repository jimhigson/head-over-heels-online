import type { UnknownRecord } from "type-fest";

import { emptyArray } from "../../utils/empty";
import { entries, valuesIter } from "../../utils/entries";
import type { AnyRoomJson } from "../RoomJson";

/**
 * a controller's setting as campaigns and saves made before it was a boolean
 * named it: by the way a switch's lever leans (left for on)
 */
type LegacySwitchSetting = "left" | "right";

const isOnForLegacySetting = {
  left: true,
  right: false,
} as const satisfies Record<LegacySwitchSetting, boolean>;

/**
 * a `modifies` entry as campaigns and saves made before boolean settings
 * could hold it
 */
type LegacyModification = {
  expectType: string;
  leftState?: unknown;
  rightState?: unknown;
  trueState?: unknown;
  falseState?: unknown;
};

/**
 * the legacy name of the state for each setting, by the setting's boolean
 */
const legacyStateKeys = {
  trueState: "leftState",
  falseState: "rightState",
} as const satisfies Record<
  "falseState" | "trueState",
  keyof LegacyModification
>;

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config) as campaigns and saves made before boolean settings could hold it
 */
type LegacyControllerConfig = UnknownRecord & {
  initialSetting?: LegacySwitchSetting;
  initiallyOn?: boolean;
  modifies?: LegacyModification[];
};

/**
 * a switch's or timer's state as saves made before boolean settings could
 * hold it
 */
type LegacyControllerState = UnknownRecord & {
  setting?: LegacySwitchSetting;
  isOn?: boolean;
};

const migrateModificationInPlace = (modification: LegacyModification): void => {
  for (const [stateKey, legacyKey] of entries(legacyStateKeys)) {
    if (legacyKey in modification) {
      modification[stateKey] = modification[legacyKey];
      delete modification[legacyKey];
    }
  }
};

/**
 * give a controller's initial setting as `initiallyOn`, and the states its
 * `modifies` entries give for each setting as `trueState`/`falseState`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateControllerConfigInPlace = (
  config: LegacyControllerConfig,
): void => {
  if (config.initialSetting !== undefined) {
    config.initiallyOn = isOnForLegacySetting[config.initialSetting];
    delete config.initialSetting;
  }
  for (const modification of config.modifies ?? emptyArray) {
    migrateModificationInPlace(modification);
  }
};

/**
 * give a switch's or timer's setting as `isOn`
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateControllerStateInPlace = (
  state: LegacyControllerState,
): void => {
  if (state.setting !== undefined) {
    state.isOn = isOnForLegacySetting[state.setting];
    delete state.setting;
  }
};

/**
 * migrate every switch, button and timer of a room json to boolean settings.
 * Idempotent, so safe to run on rooms already migrated
 *
 * Needed for campaigns authored before boolean settings, loaded from the db
 * or kept in the editor.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateSwitchSettingsInPlace = (room: AnyRoomJson): void => {
  for (const item of valuesIter(room.items)) {
    if (
      item.type === "switch" ||
      item.type === "button" ||
      item.type === "timer"
    ) {
      migrateControllerConfigInPlace(item.config);
    }
  }
};
