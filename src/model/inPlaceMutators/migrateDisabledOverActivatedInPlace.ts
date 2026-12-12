import type { UnknownRecord } from "type-fest";

import type { PlanetName } from "../../sprites/planets";
import { emptyArray } from "../../utils/empty";
import { valuesIter } from "../../utils/entries";
import type { AnyRoomJson } from "../RoomJson";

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
  | "while-player-near"
  | { type: "after-player-near"; wakeIfNearRadius: number };

/**
 * an item's activation as campaigns and saves made before `disabled` named it:
 * a mode in monsters' and moving platforms' configs, or a boolean in lamps' and
 * charles bots' configs and in-play states
 */
type LegacyActivated = boolean | LegacyActivatedMode;

const disabledForLegacyMode = {
  "after-player-near": "until-player-near",
  off: true,
  on: false,
  "on-stand": "until-stand",
  "while-player-near": true,
} as const satisfies Record<
  Exclude<LegacyActivatedMode, object>,
  boolean | string
>;

const disabledForLegacyActivated = (activated: LegacyActivated) =>
  typeof activated === "boolean" ? !activated
  : typeof activated === "string" ? disabledForLegacyMode[activated]
  : { ...activated, type: "until-player-near" as "until-player-near" };

/**
 * a config or in-play state that may name its activation as campaigns and saves
 * made before `disabled` named it
 */
type LegacyActivatedHolder = UnknownRecord & {
  activated?: LegacyActivated;
  everActivated?: boolean;
};

/**
 * give an item's activation as `disabled` (and whether it was ever activated as
 * `everEnabled`), in a config, an in-play state, or a `trueState`/`falseState`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateActivatedToDisabledInPlace = (
  holder: LegacyActivatedHolder,
): void => {
  if (holder.activated !== undefined) {
    holder.disabled = disabledForLegacyActivated(holder.activated);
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
 * migrate the recipes an emitter emits to name their activation as `disabled`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateEmitsDisabledInPlace = (emits: Emits): void => {
  if ("cycle" in emits) {
    for (const recipe of emits.cycle) {
      migrateItemJsonDisabledInPlace(recipe);
    }
  } else if ("choices" in emits) {
    for (const { emits: recipe } of emits.choices) {
      migrateItemJsonDisabledInPlace(recipe);
    }
  } else {
    migrateItemJsonDisabledInPlace(emits);
  }
};

/**
 * a controller's `trueState`/`falseState`, which may set a monster's or
 * platform's activation, or what an emitter emits
 */
type LegacyStatePatch = LegacyActivatedHolder & { emits?: Emits };

const migrateStatePatchInPlace = (statePatch: LegacyStatePatch): void => {
  migrateActivatedToDisabledInPlace(statePatch);
  if (statePatch.emits !== undefined) {
    migrateEmitsDisabledInPlace(statePatch.emits);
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
  trueState?: LegacyStatePatch;
  falseState?: LegacyStatePatch;
};

const migrateControlsEntryInPlace = (entry: LegacyControlsEntry): void => {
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
 * state they set, and their states' activation as `disabled`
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
 * a teleporter's config as campaigns and saves made before
 * `disabledUntilPlanetLiberated` named its condition
 */
type LegacyTeleporterConfig = UnknownRecord & {
  activatedIfPlanetLiberated?: PlanetName;
};

/**
 * give the planet a teleporter waits on as `disabledUntilPlanetLiberated`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateTeleporterDisabledInPlace = (
  config: LegacyTeleporterConfig,
): void => {
  if (config.activatedIfPlanetLiberated !== undefined) {
    config.disabledUntilPlanetLiberated = config.activatedIfPlanetLiberated;
    delete config.activatedIfPlanetLiberated;
  }
};

/**
 * migrate an item's config (in its json, in play, or in an emitter's recipe)
 * to name its activation as `disabled`. Idempotent
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateItemJsonDisabledInPlace = ({
  type,
  config,
}: ItemWithConfig): void => {
  // configs as campaigns and saves before `disabled` wrote them:
  switch (type) {
    case "monster":
    case "movingPlatform":
    case "lamp":
    case "charles":
      migrateConfigActivatedInPlace(config as LegacyActivatedHolder);
      break;
    case "teleporter":
    case "portableTeleporter":
      migrateTeleporterDisabledInPlace(config as LegacyTeleporterConfig);
      break;
    case "switch":
    case "button":
    case "timer":
      migrateControlsDisabledInPlace(config as LegacyControllerConfig);
      break;
    case "emitter":
      migrateEmitsDisabledInPlace((config as { emits: Emits }).emits);
      break;
  }
};

/**
 * migrate every item of a room json that names its activation to `disabled`.
 * Idempotent, so safe to run on rooms already migrated
 *
 * Needed for campaigns authored before `disabled`, loaded from the db or kept
 * in the editor.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateDisabledOverActivatedInPlace = (
  room: AnyRoomJson,
): void => {
  for (const item of valuesIter(room.items)) {
    migrateItemJsonDisabledInPlace(item);
  }
};
