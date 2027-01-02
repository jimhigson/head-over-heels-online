import type { UnknownRecord } from "type-fest";

import { emptyArray } from "../../../utils/empty";
import { valuesIter } from "../../../utils/entries";
import type { CampaignToMigrate } from "../CampaignToMigrate";
import type { RoomToMigrate } from "../RoomToMigrate";

/**
 * an item's json in format 5, as far as the migration to format 6 reads it
 */
type ItemInFormat5 = UnknownRecord & { type: string; config: UnknownRecord };

/**
 * a room's json in format 5, as far as the migration to format 6 reads it
 */
export type RoomInFormat5 = RoomToMigrate & {
  items: Record<string, ItemInFormat5>;
};

/**
 * a config, `controls` entry or `trueState`/`falseState` as campaigns wrote
 * its `disappearing` before it was a boolean: how the item disappears, which
 * its type now decides, or null for not disappearing
 */
type LegacyDisappearingHolder = UnknownRecord & {
  disappearing?: { on: string } | boolean | null;
};

/**
 * give whether an item disappears as a boolean
 */
const migrateDisappearingToBooleanInPlace = (
  holder: LegacyDisappearingHolder,
): void => {
  if (typeof holder.disappearing === "object") {
    holder.disappearing = holder.disappearing !== null;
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
 * migrate the recipes an emitter emits to say only whether their items
 * disappear
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateEmitsDisappearingInPlace = (emits: Emits): void => {
  if ("cycle" in emits) {
    for (const recipe of emits.cycle) {
      migrateItemJsonDisappearingInPlace(recipe);
    }
  } else if ("choices" in emits) {
    for (const { emits: recipe } of emits.choices) {
      migrateItemJsonDisappearingInPlace(recipe);
    }
  } else {
    migrateItemJsonDisappearingInPlace(emits);
  }
};

/**
 * a controller's `trueState`/`falseState`, which may set whether an item
 * disappears, or what an emitter emits
 */
type LegacyStatePatch = LegacyDisappearingHolder & { emits?: Emits };

const migrateStatePatchInPlace = (statePatch: LegacyStatePatch): void => {
  migrateDisappearingToBooleanInPlace(statePatch);
  if (statePatch.emits !== undefined) {
    migrateEmitsDisappearingInPlace(statePatch.emits);
  }
};

/**
 * a `controls` entry as campaigns wrote it before `disappearing` was a
 * boolean
 */
type LegacyDisappearingControlsEntry = LegacyDisappearingHolder & {
  trueState?: LegacyStatePatch;
  falseState?: LegacyStatePatch;
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config), as far as its `controls`
 */
type LegacyDisappearingControllerConfig = UnknownRecord & {
  controls?: LegacyDisappearingControlsEntry[];
};

/**
 * give whether a controller's `controls` entries, and their states, make
 * their items disappear as booleans
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateControlsDisappearingInPlace = (
  config: LegacyDisappearingControllerConfig,
): void => {
  for (const entry of config.controls ?? emptyArray) {
    // whether the targets disappear for the on setting:
    migrateDisappearingToBooleanInPlace(entry);
    if (entry.trueState !== undefined) {
      migrateStatePatchInPlace(entry.trueState);
    }
    if (entry.falseState !== undefined) {
      migrateStatePatchInPlace(entry.falseState);
    }
  }
};

/**
 * migrate an item (its json, in play, or an emitter's recipe for one) from
 * saying how it, and the items it controls or emits, disappear to only
 * whether they do
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateItemJsonDisappearingInPlace = (
  item: ItemWithConfig,
): void => {
  const { type, config } = item;
  migrateDisappearingToBooleanInPlace(config as LegacyDisappearingHolder);
  if (type === "switch" || type === "button" || type === "timer") {
    migrateControlsDisappearingInPlace(
      config as LegacyDisappearingControllerConfig,
    );
  } else if (type === "emitter") {
    migrateEmitsDisappearingInPlace((config as { emits: Emits }).emits);
  }
};

/**
 * migrate every item of a room json from saying how it disappears to only
 * whether it does. Idempotent
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateDisappearingConfigInPlace = (room: RoomInFormat5): void => {
  for (const item of valuesIter(room.items)) {
    migrateItemJsonDisappearingInPlace(item);
  }
};

/**
 * migrate a campaign from format 5 to format 6
 */
export const migrateToFormat6 = (campaign: CampaignToMigrate): void => {
  // the campaign's rooms are in format 5:
  for (const room of valuesIter(
    campaign.rooms as Record<string, RoomInFormat5>,
  )) {
    migrateDisappearingConfigInPlace(room);
  }
};
