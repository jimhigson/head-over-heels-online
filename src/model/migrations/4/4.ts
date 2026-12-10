import type { UnknownRecord } from "type-fest";

import type { PlanetName } from "../../../sprites/planets";
import { emptyArray } from "../../../utils/empty";
import { valuesIter } from "../../../utils/entries";
import type { DirectionZ } from "../../../utils/vectors/vectors";
import type { CampaignToMigrate } from "../CampaignToMigrate";
import {
  isLegacyMonsterKind,
  type LegacyMonsterKind,
} from "../legacyMonsterKinds";
import type { RoomToMigrate } from "../RoomToMigrate";

/**
 * an item's json in format 3, as far as the migration to format 4 reads it
 */
type ItemInFormat3 = UnknownRecord & { type: string; config: UnknownRecord };

/**
 * a room's json in format 3, as far as the migration to format 4 reads it
 */
export type RoomInFormat3 = RoomToMigrate & {
  items: Record<string, ItemInFormat3>;
};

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

const disabledForLegacyMode = {
  "after-player-near": "until-player-near",
  off: true,
  on: false,
  "on-stand": "until-stand",
  "while-player-near": true,
} as const satisfies Record<LegacyActivatedMode, boolean | string>;

const disabledForLegacyActivated = (activated: LegacyActivated) =>
  typeof activated === "boolean" ? !activated : (
    disabledForLegacyMode[activated]
  );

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
 * platform's activation, or what an emitter emits
 */
type LegacyStatePatch = LegacyActivatedHolder & { emits?: Emits };

const migrateStatePatchInPlace = (statePatch: LegacyStatePatch): void => {
  migrateActivatedToDisabledInPlace(statePatch);
  if (statePatch.emits !== undefined) {
    migrateEmitsRenamedFieldsInPlace(statePatch.emits);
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
export const migrateRenamedConfigFieldsInPlace = (
  room: RoomInFormat3,
): void => {
  for (const item of valuesIter(room.items)) {
    migrateItemJsonRenamedFieldsInPlace(item);
  }
};

/**
 * a `controls` entry, which campaigns and saves made before each kind of
 * monster was its own type may give an `expectType` of "monster"
 */
type LegacyMonsterControlsEntry = UnknownRecord & {
  expectType: string;
  itemIds?: string[];
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config). Switches for user settings control no items
 */
type LegacyMonsterControllerConfig = UnknownRecord & {
  controls?: LegacyMonsterControlsEntry[];
};

/**
 * the type of every monster, and of every recipe for one, anywhere in a json
 * value
 */
function* monsterTypesFoundIn(value: unknown): Generator<LegacyMonsterKind> {
  if (typeof value !== "object" || value === null) {
    return;
  }
  if (
    "type" in value &&
    typeof value.type === "string" &&
    isLegacyMonsterKind(value.type)
  ) {
    yield value.type;
  }
  // json arrays as well as objects:
  for (const child of valuesIter(value)) {
    yield* monsterTypesFoundIn(child);
  }
}

/**
 * the entries a monsters' controls entry becomes: one per kind of monster it
 * controls, each listing only the items of its own kind
 */
const entriesPerMonsterKind = (
  entry: LegacyMonsterControlsEntry,
  room: RoomInFormat3,
): LegacyMonsterControlsEntry[] =>
  entry.itemIds === undefined ?
    // controls every monster in the room - its own, and those made by recipes
    // in it, eg an emitter's:
    new Set(monsterTypesFoundIn(room.items))
      .values()
      .map((expectType) => ({ ...entry, expectType }))
      .toArray()
  : Map.groupBy(entry.itemIds, (itemId) => room.items[itemId]?.type)
      .entries()
      // ids of items not in the room control nothing:
      .filter(([expectType]) => expectType !== undefined)
      .map(([expectType, itemIds]) => ({ ...entry, expectType, itemIds }))
      .toArray();

/**
 * split each `controls` entry expecting a "monster" into one per kind of
 * monster it controls, from the types of its items in the room. The room's
 * monsters must already have their kinds as their types
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateControllerMonsterControlsInPlace = (
  config: LegacyMonsterControllerConfig,
  /**
   * the json of the room the controller is in
   */
  room: RoomInFormat3,
): void => {
  const { controls } = config;
  if (controls !== undefined) {
    config.controls = controls.flatMap((entry) =>
      entry.expectType === "monster" ?
        entriesPerMonsterKind(entry, room)
      : entry,
    );
  }
};

/**
 * split every switch's, button's and timer's `controls` entries expecting a
 * "monster" into one per kind of monster. Idempotent, so safe to run on rooms
 * already migrated
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateMonsterControlsInPlace = (room: RoomInFormat3): void => {
  for (const item of valuesIter(room.items)) {
    if (
      item.type === "switch" ||
      item.type === "button" ||
      item.type === "timer"
    ) {
      migrateControllerMonsterControlsInPlace(item.config, room);
    }
  }
};

/**
 * a sub-room as campaigns and saves made before its vertical links were keyed
 * by direction held them
 */
type LegacyVerticalLinkHolder = UnknownRecord & {
  above?: unknown;
  below?: unknown;
};

/**
 * a room's json in format 3, as far as its sub-rooms: the whole room (keyed by
 * '*'), or the cells of a divided room
 */
export type LegacyAboveBelowLinksRoom = RoomInFormat3 & {
  meta?: { subRooms?: Record<string, LegacyVerticalLinkHolder> };
};

/**
 * the sub-rooms of a room that can hold vertical links - the whole room's
 * ('*') for an undivided room, or every cell of a divided room
 */
const legacyVerticalLinkHolders = (
  room: LegacyAboveBelowLinksRoom,
): LegacyVerticalLinkHolder[] => {
  const subRooms = room.meta?.subRooms;
  if (subRooms === undefined) {
    return [];
  }
  return "*" in subRooms ? [subRooms["*"]] : Object.values(subRooms);
};

/**
 * key every sub-room's vertical links by their direction, `up` and `down`.
 * Idempotent, so safe to run on rooms already migrated
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateVerticalLinkDirectionsInPlace = (
  room: LegacyAboveBelowLinksRoom,
): void => {
  for (const holder of legacyVerticalLinkHolders(room)) {
    const { above, below } = holder;
    if (above !== undefined) {
      holder.up = above;
      delete holder.above;
    }
    if (below !== undefined) {
      holder.down = below;
      delete holder.below;
    }
  }
};

/**
 * a teleporter's config as campaigns in formats 2 and 3 named the planet it
 * needs liberated
 */
type LegacyTeleporterLiberationConfig = UnknownRecord & {
  activatedIfPlanetLiberated?: PlanetName;
};

/**
 * give the planet a teleporter needs liberated as
 * `disabledUntilPlanetLiberated`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateTeleporterLiberationConfigInPlace = (
  config: LegacyTeleporterLiberationConfig,
): void => {
  if (config.activatedIfPlanetLiberated !== undefined) {
    config.disabledUntilPlanetLiberated = config.activatedIfPlanetLiberated;
    delete config.activatedIfPlanetLiberated;
  }
};

/**
 * migrate every teleporter (fixed or portable) of a room json to
 * `disabledUntilPlanetLiberated`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateTeleporterLiberationInPlace = (
  room: RoomInFormat3,
): void => {
  for (const item of valuesIter(room.items)) {
    if (item.type === "teleporter" || item.type === "portableTeleporter") {
      migrateTeleporterLiberationConfigInPlace(item.config);
    }
  }
};

/**
 * migrate a campaign from format 3 to format 4
 */
export const migrateToFormat4 = (campaign: CampaignToMigrate): void => {
  // the campaign's rooms are in format 3:
  for (const room of valuesIter(
    campaign.rooms as Record<string, RoomInFormat3>,
  )) {
    migrateTeleporterLiberationInPlace(room);
    migrateRenamedConfigFieldsInPlace(room);
    migrateMonsterControlsInPlace(room);
    migrateVerticalLinkDirectionsInPlace(room);
  }
};
