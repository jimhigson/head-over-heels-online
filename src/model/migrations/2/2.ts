import type { UnknownRecord } from "type-fest";

import type { PlanetName } from "../../../sprites/planets";
import { emptyArray } from "../../../utils/empty";
import { entries, objectEntriesIter, valuesIter } from "../../../utils/entries";
import type { Xyz } from "../../../utils/vectors/vectors";
import { resolveTeleporterLanding } from "../../json/resolveTeleporterLanding";
import { completeTimesXyz } from "../../times";
import type { CampaignToMigrate } from "../CampaignToMigrate";
import type { RoomToMigrate } from "../RoomToMigrate";

/**
 * an item's json in format 1, as far as the migration to format 2 reads it
 */
type ItemInFormat1 = UnknownRecord & {
  type: string;
  position: Xyz;
  config: UnknownRecord;
};

/**
 * a room's json in format 1, as far as the migration to format 2 reads it
 */
export type RoomInFormat1 = RoomToMigrate & {
  items: Record<string, ItemInFormat1>;
};

/**
 * a campaign in format 1, as far as the migration to format 2 reads it
 */
export type CampaignInFormat1 = CampaignToMigrate & {
  rooms: Record<string, RoomInFormat1>;
};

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
export const migrateSwitchSettingsInPlace = (room: RoomInFormat1): void => {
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

/**
 * a room's json as it was saved while rooms also held their own id - the same
 * as the key they are stored under
 */
type LegacyRoomJsonWithId = RoomInFormat1 & { id?: string };

/**
 * remove the id that older rooms carried - a room's id is its key in the
 * campaign. Needed for json saved before rooms stopped holding their id: db
 * campaigns, and campaigns the editor kept locally
 */
export const migrateRoomIdInPlace = (room: LegacyRoomJsonWithId): void => {
  delete room.id;
};

/**
 * a teleporter's config as campaigns and saves made before
 * `activatedIfPlanetLiberated` could hold it: the condition named as a path
 * into the game's store
 */
export type LegacyTeleporterActivationConfig = UnknownRecord & {
  activatedOnStoreValue?: `planetsLiberated.${PlanetName}`;
  activatedIfPlanetLiberated?: PlanetName;
};

const legacyActivationPrefix = "planetsLiberated.";

/**
 * rename a teleporter's legacy store-path condition to the planet it names.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateTeleporterActivationConfigInPlace = (
  config: LegacyTeleporterActivationConfig,
): void => {
  const { activatedOnStoreValue } = config;
  if (activatedOnStoreValue === undefined) {
    return;
  }
  config.activatedIfPlanetLiberated = activatedOnStoreValue.slice(
    legacyActivationPrefix.length,
  ) as PlanetName;
  delete config.activatedOnStoreValue;
};

/**
 * migrate every teleporter (fixed or portable) of a room json
 *
 * Needed for campaigns authored before `activatedIfPlanetLiberated`, loaded
 * from the db or kept in the editor.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateTeleporterActivationInPlace = (
  room: RoomInFormat1,
): void => {
  for (const item of valuesIter(room.items)) {
    if (item.type === "teleporter" || item.type === "portableTeleporter") {
      migrateTeleporterActivationConfigInPlace(item.config);
    }
  }
};

/**
 * a teleporter's config as campaigns from v27 and earlier could store it: a
 * position in the destination room to land at, rather than an item to land on
 */
type LegacyTeleporterLandingConfig = {
  toRoom?: string;
  toItemId?: string;
  toPosition?: Xyz;
};

/**
 * a teleporter's (fixed or portable) json in format 1, as far as where it
 * lands
 */
type LegacyTeleporterLandingItem = ItemInFormat1 & {
  type: "portableTeleporter" | "teleporter";
  config: LegacyTeleporterLandingConfig;
};

const isLegacyTeleporterLandingItem = (
  item: ItemInFormat1,
): item is LegacyTeleporterLandingItem =>
  item.type === "teleporter" || item.type === "portableTeleporter";

/**
 * a floor's, block's or teleporter's json in format 1, as far as its footprint
 */
type FootprintItemInFormat1 = ItemInFormat1 & {
  config: { times?: Partial<Xyz> };
};

/**
 * the ids and json of a room's items of the given types
 */
const roomItemsOfTypes = (room: RoomInFormat1, ...types: string[]) =>
  objectEntriesIter(room.items).filter(([, item]) => types.includes(item.type));

/**
 * whether a position (in blocks) is over an item's footprint
 */
const isOverFootprintOf = (
  position: Xyz,
  item: FootprintItemInFormat1,
): boolean => {
  const { x, y } = item.position;
  const times = completeTimesXyz(item.config.times);
  return (
    position.x >= x &&
    position.x < x + times.x &&
    position.y >= y &&
    position.y < y + times.y
  );
};

/**
 * whether a position (in blocks) is over an item's footprint, level with its
 * base or its top
 */
const isAtBaseOrTopOf = (
  position: Xyz,
  item: FootprintItemInFormat1,
): boolean => {
  const { z } = item.position;
  return (
    isOverFootprintOf(position, item) &&
    (position.z === z ||
      position.z === z + completeTimesXyz(item.config.times).z)
  );
};

/**
 * the id of the highest floor under a position (in blocks)
 */
const floorIdBeneath = (
  room: RoomInFormat1,
  position: Xyz,
): string | undefined => {
  let beneathFloorId: string | undefined;
  let beneathFloorZ = -Infinity;
  for (const [floorId, floor] of roomItemsOfTypes(room, "floor")) {
    // a floor's position is its top:
    const { z } = floor.position;
    if (
      z <= position.z &&
      z > beneathFloorZ &&
      isOverFootprintOf(position, floor)
    ) {
      beneathFloorId = floorId;
      beneathFloorZ = z;
    }
  }
  return beneathFloorId;
};

/**
 * the id of the item of one of the given types that a position is at the base
 * or top of
 */
const itemIdAt = (
  room: RoomInFormat1,
  position: Xyz,
  ...types: string[]
): string | undefined =>
  roomItemsOfTypes(room, ...types).find(([, item]) =>
    isAtBaseOrTopOf(position, item),
  )?.[0];

/**
 * the item a teleporter lands on in place of a position
 */
type MigratedLanding = {
  itemId: string;
  /**
   * whether the teleporter lands on this item without naming it
   */
  isDefault: boolean;
};

/**
 * the item that landing at a position (in blocks) lands on: the teleporter (or
 * failing that, the block) at the position, as the original campaign's
 * landings became; else the destination's only teleporter; else the floor
 * beneath the position
 */
const landingInPlaceOfPosition = (
  destination: RoomInFormat1,
  toPosition: Xyz,
  /**
   * the teleporter being used, when it is in its own destination room
   */
  sourceItemIdInDestination: string | undefined,
): MigratedLanding | undefined => {
  const defaultLanding = resolveTeleporterLanding(
    {},
    roomItemsOfTypes(destination, "teleporter", "portableTeleporter").map(
      ([itemId]) => itemId,
    ),
    (itemId): itemId is string => itemId in destination.items,
    sourceItemIdInDestination,
  );
  const defaultItemId =
    defaultLanding.type === "item" ? defaultLanding.itemId : undefined;
  const itemId =
    itemIdAt(destination, toPosition, "teleporter", "portableTeleporter") ??
    itemIdAt(destination, toPosition, "block") ??
    defaultItemId ??
    floorIdBeneath(destination, toPosition);
  return itemId === undefined ? undefined : (
      { itemId, isDefault: itemId === defaultItemId }
    );
};

/**
 * land teleporters that landed at a position on the item at (or beneath) that
 * position. The item is only named when the teleporter doesn't land on it
 * without being told.
 *
 * Needed for campaigns from v27 (released August 2026) and earlier.
 */
export const migrateTeleporterToPositionInPlace = (
  campaign: CampaignInFormat1,
): void => {
  for (const [roomId, room] of entries(campaign.rooms)) {
    for (const [teleporterId, teleporter] of objectEntriesIter(room.items)) {
      if (!isLegacyTeleporterLandingItem(teleporter)) {
        continue;
      }
      const { config } = teleporter;
      const { toPosition } = config;
      if (toPosition === undefined) {
        continue;
      }
      delete config.toPosition;

      const destinationRoomId = config.toRoom ?? roomId;
      if (!(destinationRoomId in campaign.rooms)) {
        continue;
      }
      const landing = landingInPlaceOfPosition(
        campaign.rooms[destinationRoomId],
        toPosition,
        destinationRoomId === roomId ? teleporterId : undefined,
      );
      if (landing !== undefined && !landing.isDefault) {
        config.toItemId = landing.itemId;
      }
    }
  }
};

/**
 * the destination a switch, button or timer gives a teleporter for one of its
 * settings, as campaigns from v27 and earlier could store it
 */
type LegacyTeleporterModificationState = {
  toRoom: string;
  toPosition?: Xyz;
  toItemId?: string;
};

/**
 * a `modifies` entry, as far as the destinations it could give teleporters in
 * campaigns from v27 and earlier
 */
type LegacyTeleporterModification = {
  expectType: string;
  targets?: string[];
  trueState?: LegacyTeleporterModificationState;
  falseState?: LegacyTeleporterModificationState;
};

/**
 * a switch's, button's or timer's config, as far as its `modifies`
 */
type LegacyTeleporterControllerConfig = {
  modifies?: LegacyTeleporterModification[];
};

/**
 * a switch's, button's or timer's json in format 1, as far as the
 * destinations it could give teleporters
 */
type LegacyTeleporterControllerItem = ItemInFormat1 & {
  type: "button" | "switch" | "timer";
  config: LegacyTeleporterControllerConfig;
};

const isLegacyTeleporterControllerItem = (
  item: ItemInFormat1,
): item is LegacyTeleporterControllerItem =>
  item.type === "switch" || item.type === "button" || item.type === "timer";

/**
 * land teleporters given a destination position by a switch, button or timer
 * on the item at (or beneath) that position. The item is always named, since
 * a teleporter keeps the item named by its controller's other setting.
 *
 * Needed for campaigns from v27 (released August 2026) and earlier.
 */
export const migrateTeleporterModificationToPositionInPlace = (
  campaign: CampaignInFormat1,
): void => {
  for (const [roomId, room] of entries(campaign.rooms)) {
    for (const controller of valuesIter(room.items)) {
      if (!isLegacyTeleporterControllerItem(controller)) {
        continue;
      }
      const { modifies } = controller.config;
      for (const modification of modifies ?? emptyArray) {
        if (modification.expectType !== "teleporter") {
          continue;
        }
        const [teleporterId] = modification.targets ?? emptyArray;
        for (const state of [modification.trueState, modification.falseState]) {
          if (state?.toPosition === undefined) {
            continue;
          }
          const { toRoom, toPosition } = state;
          delete state.toPosition;
          if (!(toRoom in campaign.rooms)) {
            continue;
          }
          const landing = landingInPlaceOfPosition(
            campaign.rooms[toRoom],
            toPosition,
            toRoom === roomId ? teleporterId : undefined,
          );
          if (landing !== undefined) {
            state.toItemId = landing.itemId;
          }
        }
      }
    }
  }
};

/**
 * a button's config as campaigns from v27 and earlier could store it, while
 * its store action named the sprites option
 */
type LegacyStoreButtonConfig = {
  action?: "nextSpritesheetName" | "nextSpritesOption";
};

/**
 * a button's json as campaigns from v27 and earlier could store it, while its
 * store action named the sprites option
 */
type LegacyStoreButtonItem = ItemInFormat1 & {
  type: "button";
  config: LegacyStoreButtonConfig;
};

const isLegacyStoreButtonItem = (
  item: ItemInFormat1,
): item is LegacyStoreButtonItem => item.type === "button";

/**
 * name the store action of buttons that cycle the sprites by the spritesheet
 * name it cycles.
 *
 * Needed for campaigns from v27 (released August 2026) and earlier.
 */
export const migrateStoreButtonActionInPlace = (room: RoomInFormat1): void => {
  for (const item of valuesIter(room.items)) {
    if (!isLegacyStoreButtonItem(item)) {
      continue;
    }
    const { config } = item;
    if (config.action === "nextSpritesOption") {
      config.action = "nextSpritesheetName";
    }
  }
};

/**
 * migrate a campaign from format 1 to format 2
 */
export const migrateToFormat2 = (campaign: CampaignToMigrate): void => {
  // the campaign's rooms are in format 1:
  const campaignInFormat1 = campaign as CampaignInFormat1;
  for (const room of valuesIter(campaignInFormat1.rooms)) {
    migrateRoomIdInPlace(room);
    migrateTeleporterActivationInPlace(room);
    migrateSwitchSettingsInPlace(room);
    migrateStoreButtonActionInPlace(room);
  }
  migrateTeleporterToPositionInPlace(campaignInFormat1);
  migrateTeleporterModificationToPositionInPlace(campaignInFormat1);
};
