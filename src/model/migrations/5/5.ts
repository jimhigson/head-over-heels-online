import type { UnknownRecord } from "type-fest";

import { emptyArray } from "../../../utils/empty";
import { objectEntriesIter, valuesIter } from "../../../utils/entries";
import type { WakesOn } from "../../json/utilityJsonConfigTypes";
import type { CampaignToMigrate } from "../CampaignToMigrate";
import { isLegacyMonsterKind } from "../legacyMonsterKinds";
import type { RoomToMigrate } from "../RoomToMigrate";

/**
 * an item's json in format 4, as far as the migration to format 5 reads it
 */
type ItemInFormat4 = UnknownRecord & { type: string; config: UnknownRecord };

/**
 * a room's json in format 4, as far as the migration to format 5 reads it
 */
export type RoomInFormat4 = RoomToMigrate & {
  items: Record<string, ItemInFormat4>;
};

/**
 * the ids and json of a room's items that a predicate narrows
 */
const roomItemsWhere = <Item extends ItemInFormat4>(
  room: RoomInFormat4,
  isItem: (item: ItemInFormat4) => item is Item,
) =>
  objectEntriesIter(room.items).filter((entry): entry is [string, Item] =>
    isItem(entry[1]),
  );

/**
 * a `controls` entry as campaigns and saves made before `gang` named how it
 * switches switches. A `flip` entry toggled its switches every time its
 * controller changed
 */
type LegacyControlsEntry = UnknownRecord & {
  expectType: string;
  itemIds?: string[];
  flip?: true;
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config) as campaigns and saves made before `gang`
 */
type LegacyControllerConfig = UnknownRecord & {
  controls?: LegacyControlsEntry[];
};

/**
 * a switch's or timer's json in format 4, as far as its setting and `controls`
 */
type LegacySettingControllerItem = ItemInFormat4 & {
  type: "switch" | "timer";
  config: LegacyControllerConfig & { initiallyOn: boolean };
};

/**
 * a button's json in format 4, as far as its `controls`
 */
type LegacyButtonItem = ItemInFormat4 & {
  type: "button";
  config: LegacyControllerConfig;
};

const isLegacySwitchItem = (
  item: ItemInFormat4,
): item is LegacySettingControllerItem => item.type === "switch";

const isLegacyControllerItem = (
  item: ItemInFormat4,
): item is LegacyButtonItem | LegacySettingControllerItem =>
  item.type === "switch" || item.type === "button" || item.type === "timer";

/**
 * whether each switch in a room is on, by its json item id
 */
export type SwitchSettings = ReadonlyMap<string, boolean>;

/**
 * the entries a `flip` entry becomes: one ganging in step the switches that
 * are set as its controller is, and one out of step the rest
 */
const gangEntries = (
  entry: LegacyControlsEntry,
  /**
   * the json item id of the controller
   */
  controllerId: string,
  controllerIsOn: boolean,
  switchSettings: SwitchSettings,
): LegacyControlsEntry[] => {
  const targetIdsByInStep = Map.groupBy(
    (entry.itemIds ?? switchSettings.keys().toArray()).filter(
      // a controller doesn't switch itself, and ids of items not in the room
      // switch nothing:
      (itemId) => itemId !== controllerId && switchSettings.has(itemId),
    ),
    (itemId) => switchSettings.get(itemId) === controllerIsOn,
  );

  delete entry.flip;
  if (targetIdsByInStep.size < 2) {
    // every target is in step, or every target out of step:
    const [gang = true] = targetIdsByInStep.keys();
    return [{ ...entry, gang }];
  }
  return targetIdsByInStep
    .entries()
    .map(([gang, itemIds]) => ({ ...entry, gang, itemIds }))
    .toArray();
};

/**
 * give a controller's `flip` entries as `gang`: in step for the switches set
 * as the controller is, out of step for the rest, so each keeps changing to
 * the setting toggling it gave
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateControllerFlipToGangInPlace = (
  config: LegacyControllerConfig,
  /**
   * the json item id of the controller
   */
  controllerId: string,
  controllerIsOn: boolean,
  switchSettings: SwitchSettings,
): void => {
  const { controls } = config;
  if (controls !== undefined) {
    config.controls = controls.flatMap((entry) =>
      entry.flip === undefined ?
        entry
      : gangEntries(entry, controllerId, controllerIsOn, switchSettings),
    );
  }
};

/**
 * give every switch's, button's and timer's `flip` entries as `gang`, from the
 * settings the room's controllers start at. Idempotent, so safe to run on
 * rooms already migrated. The room's controllers must already have their
 * settings as `initiallyOn` and their entries as `controls`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateFlipToGangInPlace = (room: RoomInFormat4): void => {
  const switchSettings: SwitchSettings = new Map(
    roomItemsWhere(room, isLegacySwitchItem).map(([itemId, { config }]) => [
      itemId,
      config.initiallyOn,
    ]),
  );
  for (const [itemId, controller] of roomItemsWhere(
    room,
    isLegacyControllerItem,
  )) {
    migrateControllerFlipToGangInPlace(
      controller.config,
      itemId,
      // buttons start unpressed:
      controller.type !== "button" && controller.config.initiallyOn,
      switchSettings,
    );
  }
};

/**
 * what wakes a disabled monster or moving platform, as campaigns gave it in
 * `disabled` before `wakesOn`
 */
type LegacyDisabledUntil = "until-player-near" | "until-stand";

const wakesOnForLegacyDisabledUntil = {
  "until-player-near": "player-near",
  "until-stand": "stand",
} as const satisfies Record<LegacyDisabledUntil, WakesOn>;

/**
 * a config or `trueState`/`falseState` that may give what wakes its item in
 * `disabled`, as campaigns did before `wakesOn`
 */
type LegacyDisabledHolder = UnknownRecord & {
  disabled?: boolean | LegacyDisabledUntil;
};

/**
 * give what wakes a disabled item as `wakesOn`, leaving `disabled` a boolean
 */
const migrateDisabledUntilToWakesOnInPlace = (
  holder: LegacyDisabledHolder,
): void => {
  const { disabled } = holder;
  if (typeof disabled === "string") {
    holder.disabled = true;
    holder.wakesOn = wakesOnForLegacyDisabledUntil[disabled];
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
 * migrate the recipes an emitter emits to `locomotion` and `wakesOn`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateEmitsLocomotionAndWakesOnInPlace = (emits: Emits): void => {
  if ("cycle" in emits) {
    for (const recipe of emits.cycle) {
      migrateItemJsonLocomotionAndWakesOnInPlace(recipe);
    }
  } else if ("choices" in emits) {
    for (const { emits: recipe } of emits.choices) {
      migrateItemJsonLocomotionAndWakesOnInPlace(recipe);
    }
  } else {
    migrateItemJsonLocomotionAndWakesOnInPlace(emits);
  }
};

/**
 * a controller's `trueState`/`falseState` as campaigns could give it before
 * `wakesOn`, when it could also set whether its item was ever enabled
 */
type LegacyStatePatch = LegacyDisabledHolder & {
  everEnabled?: boolean;
  emits?: Emits;
};

const migrateStatePatchInPlace = (statePatch: LegacyStatePatch): void => {
  // the engine records an item ever being enabled, so states don't set it:
  delete statePatch.everEnabled;
  migrateDisabledUntilToWakesOnInPlace(statePatch);
  if (statePatch.emits !== undefined) {
    migrateEmitsLocomotionAndWakesOnInPlace(statePatch.emits);
  }
};

/**
 * a `controls` entry as campaigns could give it before `disappearing` named
 * how it sets a block, and before `wakesOn`
 */
type LegacyStatesControlsEntry = UnknownRecord & {
  makesStable?: boolean;
  trueState?: LegacyStatePatch;
  falseState?: LegacyStatePatch;
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config), as far as its `controls`
 */
type LegacyStatesControllerConfig = UnknownRecord & {
  controls?: LegacyStatesControlsEntry[];
};

/**
 * give how a controller's `controls` entries set blocks as `disappearing`, and
 * what their states wake as `wakesOn`, without whether the item was ever
 * enabled
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateControlsStatesInPlace = (
  config: LegacyStatesControllerConfig,
): void => {
  for (const entry of config.controls ?? emptyArray) {
    if (entry.makesStable !== undefined) {
      // the disappearing state of the on setting:
      entry.disappearing = entry.makesStable ? null : { on: "stand" };
      delete entry.makesStable;
    }
    if (entry.trueState !== undefined) {
      migrateStatePatchInPlace(entry.trueState);
    }
    if (entry.falseState !== undefined) {
      migrateStatePatchInPlace(entry.falseState);
    }
  }
};

/**
 * a monster's or moving platform's config as campaigns gave it before
 * `locomotion` named how it moves itself, and before `wakesOn`
 */
type LegacyLocomotiveConfig = LegacyDisabledHolder & {
  movement?: unknown;
};

/**
 * give how a monster or moving platform moves itself as `locomotion`, and what
 * wakes it as `wakesOn`
 */
const migrateLocomotiveConfigInPlace = (
  config: LegacyLocomotiveConfig,
): void => {
  migrateDisabledUntilToWakesOnInPlace(config);
  if (config.movement !== undefined) {
    config.locomotion = config.movement;
    delete config.movement;
  }
};

/**
 * migrate an item (its json, in play, or an emitter's recipe for one) to
 * `locomotion` and `wakesOn`, and its controls' blocks to `disappearing`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateItemJsonLocomotionAndWakesOnInPlace = (
  item: ItemWithConfig,
): void => {
  const { type, config } = item;
  // each kind of monster is its own type:
  if (isLegacyMonsterKind(type) || type === "movingPlatform") {
    migrateLocomotiveConfigInPlace(config as LegacyLocomotiveConfig);
  } else if (type === "switch" || type === "button" || type === "timer") {
    migrateControlsStatesInPlace(config as LegacyStatesControllerConfig);
  } else if (type === "emitter") {
    migrateEmitsLocomotionAndWakesOnInPlace((config as { emits: Emits }).emits);
  }
};

/**
 * migrate every item of a room json to `locomotion` and `wakesOn`, and its
 * controls' blocks to `disappearing`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateLocomotionAndWakesOnInPlace = (
  room: RoomInFormat4,
): void => {
  for (const item of valuesIter(room.items)) {
    migrateItemJsonLocomotionAndWakesOnInPlace(item);
  }
};

/**
 * migrate a campaign from format 4 to format 5
 */
export const migrateToFormat5 = (campaign: CampaignToMigrate): void => {
  // the campaign's rooms are in format 4:
  for (const room of valuesIter(
    campaign.rooms as Record<string, RoomInFormat4>,
  )) {
    migrateFlipToGangInPlace(room);
    migrateLocomotionAndWakesOnInPlace(room);
  }
};
