import type { UnknownRecord } from "type-fest";

import { emptyArray } from "../../utils/empty";
import { valuesIter } from "../../utils/entries";
import type { DirectionZ } from "../../utils/vectors/vectors";
import type { WakesOn } from "../json/utilityJsonConfigTypes";
import type { AnyRoomJson } from "../RoomJson";
import type { LegacyMonsterKind } from "./legacyMonsterKinds";

/**
 * when a monster or moving platform became active, as campaigns and saves made
 * before `disabled` named it
 */
type LegacyActivatedMode =
  | "after-player-near"
  | "off"
  | "on-stand"
  | "on"
  // removed from configs - it loads as off does
  | "while-player-near";

/**
 * an item's activation as campaigns and saves made before `disabled` named it:
 * a mode in monsters' and moving platforms' configs, or a boolean in lamps' and
 * charles bots' configs and in-play states
 */
type LegacyActivated = boolean | LegacyActivatedMode;

/**
 * an item's activation as `disabled`, and `wakesOn` for what wakes it
 */
type Activation = { disabled: boolean; wakesOn?: WakesOn };

const activationForLegacyMode = {
  "after-player-near": { disabled: true, wakesOn: "player-near" },
  off: { disabled: true },
  on: { disabled: false },
  "on-stand": { disabled: true, wakesOn: "stand" },
  "while-player-near": { disabled: true },
} as const satisfies Record<LegacyActivatedMode, Activation>;

const activationForLegacyActivated = (
  activated: LegacyActivated,
): Activation =>
  typeof activated === "boolean" ?
    { disabled: !activated }
  : activationForLegacyMode[activated];

/**
 * a config or in-play state that may name its activation as campaigns and saves
 * made before `disabled` named it
 */
type LegacyActivatedHolder = UnknownRecord & {
  activated?: LegacyActivated;
  everActivated?: boolean;
};

/**
 * give an item's activation as `disabled` and what wakes it as `wakesOn` (and
 * whether it was ever activated as `everEnabled`), in a config, an in-play
 * state, or a `trueState`/`falseState`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateActivatedToDisabledInPlace = (
  holder: LegacyActivatedHolder,
): void => {
  if (holder.activated !== undefined) {
    Object.assign(holder, activationForLegacyActivated(holder.activated));
    delete holder.activated;
  }
  if (holder.everActivated !== undefined) {
    holder.everEnabled = holder.everActivated;
    delete holder.everActivated;
  }
};

/**
 * give a config's activation as `disabled`, left out where it is the default,
 * false
 */
const migrateConfigActivatedInPlace = (config: LegacyActivatedHolder): void => {
  migrateActivatedToDisabledInPlace(config);
  if (config.disabled === false) {
    delete config.disabled;
  }
};

/**
 * an item's json, an in-play item, or an emitter's recipe for one
 */
type ItemWithConfig = { type: string; config: object };

/**
 * what an emitter emits, in its config, its in-play state or a controller's
 * `trueState`/`falseState`
 */
type Emits =
  | { choices: { emits: ItemWithConfig }[] }
  | { cycle: ItemWithConfig[] }
  | ItemWithConfig;

/**
 * migrate the recipes an emitter emits to the names their config fields have
 * now
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateEmitsRenamedFieldsInPlace = (emits: Emits): void => {
  if ("cycle" in emits) {
    for (const recipe of emits.cycle) {
      migrateItemJsonRenamedFieldsInPlace(recipe);
    }
  } else if ("choices" in emits) {
    for (const { emits: recipe } of emits.choices) {
      migrateItemJsonRenamedFieldsInPlace(recipe);
    }
  } else {
    migrateItemJsonRenamedFieldsInPlace(emits);
  }
};

/**
 * a controller's `trueState`/`falseState`, which may set a monster's or
 * platform's activation, what an emitter emits, or whether an item
 * disappears - as how it disappears (or null for not) before that was a
 * boolean
 */
type LegacyStatePatch = LegacyActivatedHolder & {
  emits?: Emits;
  disappearing?: { on: string } | boolean | null;
};

const migrateStatePatchInPlace = (statePatch: LegacyStatePatch): void => {
  // the engine records an item ever being enabled, so states don't set it:
  delete statePatch.everActivated;
  migrateActivatedToDisabledInPlace(statePatch);
  if (statePatch.emits !== undefined) {
    migrateEmitsRenamedFieldsInPlace(statePatch.emits);
  }
  // how the item disappears, or null for not:
  if (typeof statePatch.disappearing === "object") {
    statePatch.disappearing = statePatch.disappearing !== null;
  }
};

/**
 * a `controls` entry as campaigns and saves made before its shorthands were
 * named after the state they set
 */
type LegacyControlsEntry = UnknownRecord & {
  activates?: boolean;
  disables?: boolean;
  switchedDirection?: unknown;
  makesStable?: boolean;
  trueState?: LegacyStatePatch;
  falseState?: LegacyStatePatch;
};

const migrateControlsEntryInPlace = (entry: LegacyControlsEntry): void => {
  if (entry.makesStable !== undefined) {
    // whether the targets disappear for the on setting:
    entry.disappearing = !entry.makesStable;
    delete entry.makesStable;
  }
  if (entry.activates !== undefined) {
    entry.disabled = !entry.activates;
    delete entry.activates;
  }
  if (entry.disables !== undefined) {
    entry.disabled = entry.disables;
    delete entry.disables;
  }
  if (entry.switchedDirection !== undefined) {
    entry.facing = entry.switchedDirection;
    delete entry.switchedDirection;
  }
  if (entry.trueState !== undefined) {
    migrateStatePatchInPlace(entry.trueState);
  }
  if (entry.falseState !== undefined) {
    migrateStatePatchInPlace(entry.falseState);
  }
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config) as campaigns and saves made before `disabled` named activation
 */
type LegacyControllerConfig = UnknownRecord & {
  controls?: LegacyControlsEntry[];
};

/**
 * give the shorthands of a controller's `controls` entries the names of the
 * state they set, and their states' activation as `disabled`, without whether
 * the item was ever enabled
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateControlsDisabledInPlace = (
  config: LegacyControllerConfig,
): void => {
  for (const entry of config.controls ?? emptyArray) {
    migrateControlsEntryInPlace(entry);
  }
};

/**
 * a config naming the way it starts facing as campaigns and saves made before
 * `direction` named it
 */
type LegacyStartDirectionHolder = UnknownRecord & {
  startDirection?: unknown;
};

/**
 * give the way an item starts facing as `direction`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
const migrateStartDirectionInPlace = (
  config: LegacyStartDirectionHolder,
): void => {
  if (config.startDirection !== undefined) {
    config.direction = config.startDirection;
    delete config.startDirection;
  }
};

/**
 * a config naming how its item moves itself as campaigns and saves made before
 * `locomotion` named it
 */
type LegacyMovementHolder = UnknownRecord & {
  movement?: unknown;
};

/**
 * give how an item moves itself as `locomotion`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
const migrateMovementToLocomotionInPlace = (
  config: LegacyMovementHolder,
): void => {
  if (config.movement !== undefined) {
    config.locomotion = config.movement;
    delete config.movement;
  }
};

/**
 * a lift's config as campaigns and saves made before its `direction` was
 * required, when leaving it out meant up
 */
type LegacyLiftConfig = LegacyStartDirectionHolder & {
  direction?: DirectionZ;
};

/**
 * give a lift the direction it starts going as `direction`, always
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
const migrateLiftDirectionInPlace = (config: LegacyLiftConfig): void => {
  migrateStartDirectionInPlace(config);
  config.direction ??= "up";
};

/**
 * a door's (or in play, its portal's) config as campaigns and saves made before
 * `toItemId` named the door it leads to
 */
type LegacyDoorConfig = UnknownRecord & {
  toDoor?: string;
};

/**
 * give the door a door leads to as `toItemId`, as teleporters name theirs
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
const migrateToDoorInPlace = (config: LegacyDoorConfig): void => {
  if (config.toDoor !== undefined) {
    config.toItemId = config.toDoor;
    delete config.toDoor;
  }
};

/**
 * a barrier's, block's or conveyor's config as campaigns and saves wrote it
 * before `disappearing` was a boolean, when it named how the item disappears
 */
type LegacyDisappearingConfig = UnknownRecord & {
  disappearing?: { on: string } | true;
};

/**
 * give an item that disappears `disappearing: true`; how it disappears is given
 * by its type
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
const migrateDisappearingConfigInPlace = (
  config: LegacyDisappearingConfig,
): void => {
  if (typeof config.disappearing === "object") {
    config.disappearing = true;
  }
};

/**
 * a monster's config as campaigns and saves wrote it before each kind of
 * monster was its own type
 */
type LegacyMonsterConfig = UnknownRecord & { which: LegacyMonsterKind };

/**
 * give a monster its kind as its type
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
const migrateMonsterTypeInPlace = (item: ItemWithConfig): void => {
  if (item.type === "monster") {
    const { which, ...config } = item.config as LegacyMonsterConfig;
    item.type = which;
    item.config = config;
  }
};

/**
 * migrate an item (its json, in play, or an emitter's recipe for one) to the
 * names its config fields have now, filling in fields it now requires, and a
 * monster to the type of its kind. Idempotent
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateItemJsonRenamedFieldsInPlace = (
  item: ItemWithConfig,
): void => {
  const { type, config } = item;
  // configs as campaigns and saves wrote them before their fields were renamed
  // or required:
  switch (type) {
    case "monster":
    case "movingPlatform":
      migrateConfigActivatedInPlace(config as LegacyActivatedHolder);
      migrateStartDirectionInPlace(config as LegacyStartDirectionHolder);
      migrateMovementToLocomotionInPlace(config as LegacyMovementHolder);
      break;
    case "sceneryPlayer":
      migrateStartDirectionInPlace(config as LegacyStartDirectionHolder);
      break;
    case "lift":
      migrateLiftDirectionInPlace(config as LegacyLiftConfig);
      break;
    case "lamp":
    case "charles":
      migrateConfigActivatedInPlace(config as LegacyActivatedHolder);
      break;
    case "door":
    case "portal":
      migrateToDoorInPlace(config as LegacyDoorConfig);
      break;
    case "switch":
    case "button":
    case "timer":
      migrateControlsDisabledInPlace(config as LegacyControllerConfig);
      break;
    case "emitter":
      migrateEmitsRenamedFieldsInPlace((config as { emits: Emits }).emits);
      break;
    case "barrier":
    case "block":
    case "conveyor":
      migrateDisappearingConfigInPlace(config as LegacyDisappearingConfig);
      break;
  }
  migrateMonsterTypeInPlace(item);
};

/**
 * migrate every item of a room json to the names its config fields have now.
 * Idempotent, so safe to run on rooms already migrated
 *
 * Needed for campaigns authored before the renames, loaded from the db or kept
 * in the editor.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateRenamedConfigFieldsInPlace = (room: AnyRoomJson): void => {
  for (const item of valuesIter(room.items)) {
    migrateItemJsonRenamedFieldsInPlace(item);
  }
};
