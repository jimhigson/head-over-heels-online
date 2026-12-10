import type { UnknownRecord } from "type-fest";

import type { MarkdownPageName } from "../../../manual/pages";
import type { PlanetName, SceneryName, Wall } from "../../../sprites/planets";
import { emptyArray } from "../../../utils/empty";
import { keys, objectEntriesIter, valuesIter } from "../../../utils/entries";
import { roundToNearest } from "../../../utils/maths/maths";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import {
  alongAxisOfDirectionXy,
  type DirectionXy4,
  doorAlongAxis,
  oppositeDirection,
  vectorClosestDirectionXy4,
  type Xy,
  type Xyz,
  xyzEqual,
} from "../../../utils/vectors/vectors";
import { nextItemIdInItems } from "../../inPlaceMutators/nextItemId";
import { rotatingSceneryTiles } from "../../inPlaceMutators/rotatingSceneryTiles";
import { typePrefix } from "../../json/typePrefix";
import { completeTimesXyz } from "../../times";
import type { CampaignToMigrate } from "../CampaignToMigrate";
import type { LegacyMonsterKind } from "../legacyMonsterKinds";
import type { RoomToMigrate } from "../RoomToMigrate";

/**
 * an item's json as campaigns saved before formats were recorded held it, as
 * far as the migration to format 1 reads it
 */
type ItemBeforeFormat1 = UnknownRecord & {
  type: string;
  position: Xyz;
  config: UnknownRecord;
};

/**
 * a room's json as campaigns saved before formats were recorded held it, as
 * far as the migration to format 1 reads it
 */
export type RoomBeforeFormat1 = RoomToMigrate & {
  planet: SceneryName;
  items: Record<string, ItemBeforeFormat1>;
};

/**
 * the shape a wall's config could take before every wall was required to
 * carry tiles: near (towards/right) walls had no tiles and, if they were a
 * non-default length, encoded that length in a times property. The direction
 * is a name in json/old saves, or a unit vector for an in-play wall from a
 * newer save
 */
export type LegacyWallConfig = {
  direction: DirectionXy4 | Xyz;
  tiles?: Array<Wall<SceneryName>>;
  times?: Partial<Xy>;
};

/**
 * a wall's json as campaigns stored it before every wall carried tiles
 */
type LegacyWallItem = ItemBeforeFormat1 & {
  type: "wall";
  config: LegacyWallConfig;
};

const isLegacyWall = (item: ItemBeforeFormat1): item is LegacyWallItem =>
  item.type === "wall";

const legacyWallAlongAxis = (direction: LegacyWallConfig["direction"]) =>
  typeof direction === "string" ?
    doorAlongAxis(direction)
  : alongAxisOfDirectionXy(direction);

/**
 * normalise a single wall's config so it carries tiles: tiles are generated
 * from the scenery, sized to the config's times (length) or one tile if no
 * length was given, and any times property is removed. No-op for walls that
 * already carry tiles.
 *
 * Needed for saves from v25 (released June 2026) and earlier.
 */
export const migrateWallConfigInPlace = (
  config: LegacyWallConfig,
  planet: SceneryName,
  /** the wall's position along its axis, in blocks - phases the tile pattern */
  positionAlongAxisBlocks: number,
): void => {
  if (config.times === undefined && config.tiles !== undefined) {
    return;
  }

  const alongAxis = legacyWallAlongAxis(config.direction);
  const length = config.times?.[alongAxis] ?? config.tiles?.length ?? 1;
  config.tiles = Array.from(
    rotatingSceneryTiles(planet, length, positionAlongAxisBlocks),
  );
  delete config.times;
};

/**
 * remove near walls of no length. Splitting a wall around a door at the end of
 * a room could leave one with a length of zero or less, which drew nothing and
 * blocked nothing.
 *
 * Needed for campaigns from v25 (released June 2026) and earlier.
 */
export const migrateZeroLengthWallsInPlace = (
  room: RoomBeforeFormat1,
): void => {
  for (const itemId of keys(room.items)) {
    const item = room.items[itemId];
    if (!isLegacyWall(item)) {
      continue;
    }
    const { config } = item;
    const length = config.times?.[legacyWallAlongAxis(config.direction)];
    if (length !== undefined && length < 1) {
      delete room.items[itemId];
    }
  }
};

/**
 * normalise a room's walls so every wall carries tiles.
 *
 * needed for json authored before tiles were universal (old saved community
 * rooms) and for the original-campaign patches, which resize a near wall by
 * adding a times property.
 *
 * Needed for saves from v25 (released June 2026) and earlier.
 */
export const migrateWallTilesInPlace = (room: RoomBeforeFormat1): void => {
  for (const item of valuesIter(room.items)) {
    if (!isLegacyWall(item)) {
      continue;
    }
    const { config } = item;
    const alongAxis = legacyWallAlongAxis(config.direction);
    migrateWallConfigInPlace(config, room.planet, item.position[alongAxis]);
  }
};

/**
 * the shape a tower block's config could take before towers were restricted to
 * vertical stacking: a `block` with `style: "tower"` and a `times` that could
 * repeat in x/y as well as z.
 */
type LegacyTowerConfig = {
  style: "tower";
  times?: Partial<Xyz>;
  disappearing?: { on: "stand" };
};

/**
 * a tower's json as campaigns stored it before towers were restricted to
 * vertical stacking
 */
type LegacyTowerItem = ItemBeforeFormat1 & {
  type: "block";
  config: LegacyTowerConfig;
};

const isLegacyTower = (item: ItemBeforeFormat1): item is LegacyTowerItem =>
  item.type === "block" && item.config.style === "tower";

/**
 * normalise towers so each is a single vertical column: any legacy tower that
 * repeats in x and/or y (`times.x`/`.y` > 1) is replaced by one tower per x/y
 * cell, each keeping only its `times.z`.
 *
 * Towers are cylindrical, so an x/y-repeated tower reads as a grid of separate
 * pillars anyway; splitting them lets each slide and z-sort independently under
 * camera rotation, and keeps the json to the z-only `times` its type now allows.
 *
 * Needed for json authored before this restriction: the original-campaign
 * generation (adjacent towers used to consolidate in x/y) and old community
 * campaigns loaded from the db.
 */
export const migrateTowersInPlace = (room: RoomBeforeFormat1): void => {
  for (const id of keys(room.items)) {
    const item = room.items[id];
    if (!isLegacyTower(item)) {
      continue;
    }
    const { config } = item;

    const { x: timesX, y: timesY, z: timesZ } = completeTimesXyz(config.times);

    const towerConfig = (): LegacyTowerConfig => ({
      style: "tower",
      ...(config.disappearing === undefined ?
        {}
      : { disappearing: config.disappearing }),
      ...(timesZ > 1 ? { times: { z: timesZ } } : {}),
    });

    if (timesX <= 1 && timesY <= 1) {
      // already a single column - just drop any redundant x/y from times:
      item.config = towerConfig();
      continue;
    }

    // split into one tower per x/y cell, each a z-only column. Each column takes
    // a fresh id from the normal per-type scheme (`b`, `b1`, … - reclaiming the
    // freed id of the split tower first), matching `keyItems`, so the columns
    // read like any other block rather than carrying a `_x_y` split-history suffix:
    delete room.items[id];
    for (let x = 0; x < timesX; x++) {
      for (let y = 0; y < timesY; y++) {
        const fragmentId = nextItemIdInItems(room.items, typePrefix[item.type]);
        room.items[fragmentId] = {
          ...item,
          position: {
            x: item.position.x + x,
            y: item.position.y + y,
            z: item.position.z,
          },
          config: towerConfig(),
        };
      }
    }
  }
};

/**
 * a link to the room above or below, as rooms gave it before formats were
 * recorded
 */
type LegacyVerticalLink = { room: string; subRoom?: string };

/**
 * the whole-room ('*') sub-room of an undivided room, as rooms gave it before
 * formats were recorded
 */
type LegacyWholeRoomSubRoom = {
  above?: LegacyVerticalLink;
  below?: LegacyVerticalLink;
  nonContiguousRelationship?: LegacyNonContiguousRelationship;
};

/**
 * a cell of a divided room, as rooms gave it before formats were recorded
 */
type LegacySubRoom = LegacyWholeRoomSubRoom & {
  /**
   * the grid position (on the map) of this sub-room
   */
  gridPosition: Xy;
  /**
   * where the sub-room starts and ends once loaded
   */
  physicalPosition: {
    from: Xy;
    to: Xy;
  };
};

/**
 * a room's sub-rooms before formats were recorded: the whole room (keyed by
 * '*'), or the cells of a divided room
 */
type LegacySubRooms =
  { "*": LegacyWholeRoomSubRoom } | Record<string, LegacySubRoom>;

/**
 * whether a room's sub-rooms are the whole-room ('*') form. The index
 * signature of the divided form means a bare `"*" in subRooms` does not narrow
 * the union
 */
export const isLegacyWholeRoomSubRooms = (
  subRooms: LegacySubRooms,
): subRooms is { "*": LegacyWholeRoomSubRoom } => "*" in subRooms;

/**
 * a non-contiguous relationship from one sub-room to another, as rooms gave it
 * before formats were recorded
 */
type LegacyNonContiguousRelationship = {
  with: { room: string; subRoom?: string };
  gridOffset: Xyz;
};

/**
 * a room as it used to be stored: the vertical links were top-level fields on
 * the room. They now live per sub-room inside `meta.subRooms`.
 */
export type LegacyVerticalLinksRoom = RoomBeforeFormat1 & {
  roomAbove?: string;
  subRoomAbove?: string;
  roomBelow?: string;
  subRoomBelow?: string;
  meta?: { subRooms?: LegacySubRooms };
};

/**
 * a room as it used to be stored: the non-contiguous relationship lived on the
 * room's `meta`. It now lives per sub-room inside `meta.subRooms`.
 */
export type LegacyNonContiguousRoom = RoomBeforeFormat1 & {
  meta?: {
    nonContiguousRelationship?: LegacyNonContiguousRelationship;
    subRooms?: LegacySubRooms;
  };
};

const findOriginCell = (
  subRooms: Record<string, LegacySubRoom>,
): LegacySubRoom => {
  for (const [, cell] of objectEntriesIter(subRooms)) {
    if (cell.gridPosition.x === 0 && cell.gridPosition.y === 0) {
      return cell;
    }
  }
  const [first] = valuesIter(subRooms);
  return first;
};

/**
 * convert a room in the old format - where vertical links were top-level
 * `roomAbove`/`roomBelow` fields - to the current format where they live on a
 * sub-room. Idempotent: rooms already in the new format are left untouched.
 */
export const migrateVerticalLinksInPlace = (
  room: LegacyVerticalLinksRoom,
): void => {
  const { roomAbove, subRoomAbove, roomBelow, subRoomBelow } = room;

  if (roomAbove === undefined && roomBelow === undefined) {
    return;
  }

  delete room.roomAbove;
  delete room.subRoomAbove;
  delete room.roomBelow;
  delete room.subRoomBelow;

  const above =
    roomAbove === undefined ? undefined : (
      {
        room: roomAbove,
        ...(subRoomAbove !== undefined && { subRoom: subRoomAbove }),
      }
    );
  const below =
    roomBelow === undefined ? undefined : (
      {
        room: roomBelow,
        ...(subRoomBelow !== undefined && { subRoom: subRoomBelow }),
      }
    );

  const subRooms = room.meta?.subRooms;
  if (subRooms !== undefined && !isLegacyWholeRoomSubRooms(subRooms)) {
    // a divided room: best-effort - put the single link on the origin cell
    const cell = findOriginCell(subRooms);
    cell.above = above ?? cell.above;
    cell.below = below ?? cell.below;
  } else {
    // an undivided room: hold the link on the whole-room ('*') form
    room.meta ??= {};
    room.meta.subRooms = {
      "*": {
        ...(above !== undefined && { above }),
        ...(below !== undefined && { below }),
      },
    };
  }
};

/**
 * convert a room in the old format - where a non-contiguous relationship was a
 * `meta.nonContiguousRelationship` field on the room - to the current format
 * where it lives on a sub-room. Idempotent: rooms already in the new format are
 * left untouched.
 */
export const migrateNonContiguousRelationshipInPlace = (
  room: LegacyNonContiguousRoom,
): void => {
  if (room.meta?.nonContiguousRelationship === undefined) {
    return;
  }
  const relationship = room.meta.nonContiguousRelationship;
  delete room.meta.nonContiguousRelationship;

  const subRooms = room.meta?.subRooms;
  if (subRooms !== undefined && !isLegacyWholeRoomSubRooms(subRooms)) {
    // a divided room: best-effort - put the relationship on the origin cell
    const cell = findOriginCell(subRooms);
    cell.nonContiguousRelationship ??= relationship;
  } else if (subRooms !== undefined) {
    // an undivided room that already has a whole-room ('*') cell (eg from the
    // vertical-links migration) - add the relationship to it
    subRooms["*"].nonContiguousRelationship ??= relationship;
  } else {
    // an undivided room with no sub-rooms yet - hold it on the whole-room form
    room.meta ??= {};
    room.meta.subRooms = {
      "*": { nonContiguousRelationship: relationship },
    };
  }
};

/**
 * a room as it was stored while it gave its own size, which its floor and
 * walls now give
 */
type LegacySizedRoom = RoomBeforeFormat1 & { size?: Xy };

/**
 * remove the size a room gave for itself.
 *
 * Needed for campaigns saved before 30 July 2025.
 */
export const migrateRoomSizeInPlace = (room: LegacySizedRoom): void => {
  delete room.size;
};

/**
 * a room as it was stored while it could place the portal under its ceiling
 * itself, which a room divided into sub-rooms now does for each of them
 */
type LegacyCeilingPointRoom = RoomBeforeFormat1 & {
  ceilingRelativePoint?: Xy;
};

/**
 * remove the point a room gave for the portal under its ceiling.
 *
 * Needed for campaigns from v22 (released April 2026) and earlier.
 */
export const migrateCeilingRelativePointInPlace = (
  room: LegacyCeilingPointRoom,
): void => {
  delete room.ceilingRelativePoint;
};

/**
 * a room's map label in any shape campaigns stored it in: placed by an offset
 * on the map and aligned to one side of it, or (from v23) by a direction
 */
type LegacyMapLabel = {
  text: string;
  direction?: DirectionXy4;
  gridOffset?: Xy;
  align?: "left" | "right";
};

/**
 * a room as campaigns stored it, as far as its map label
 */
export type LegacyLabelledRoom = RoomBeforeFormat1 & {
  meta?: { label?: LegacyMapLabel };
};

/**
 * place a room's map label by the direction its offset moved it in.
 *
 * Needed for campaigns from v22 (released April 2026) and earlier.
 */
export const migrateMapLabelInPlace = (room: LegacyLabelledRoom): void => {
  const label = room.meta?.label;
  if (label?.gridOffset === undefined) {
    return;
  }
  const direction = vectorClosestDirectionXy4(label.gridOffset);
  if (direction === undefined) {
    // a label that isn't offset has no direction to be placed in
    return;
  }
  label.direction = direction;
  delete label.gridOffset;
  delete label.align;
};

/**
 * the grid items are placed on, in blocks, across the floor (x and y)
 */
const itemPositionGridXy = 0.125;

/**
 * move every item across the floor to the nearest point on the grid.
 *
 * Needed for campaigns from v24 (released June 2026) and earlier: the original
 * campaign, and so rooms copied from it, placed some barriers off the grid
 */
export const migrateOffGridPositionsInPlace = (
  room: RoomBeforeFormat1,
): void => {
  for (const item of valuesIter(room.items)) {
    item.position.x = roundToNearest(item.position.x, itemPositionGridXy);
    item.position.y = roundToNearest(item.position.y, itemPositionGridXy);
  }
};

/**
 * a monster's config as campaigns stored it while monsters could be active
 * only while the player was near, or before every monster that turns had a
 * start direction
 */
type LegacyMonsterConfig = {
  which: LegacyMonsterKind;
  activated: unknown;
  startDirection?: DirectionXy4;
};

/**
 * a monster's json as campaigns stored it while monsters could be active only
 * while the player was near, or before every monster that turns had a start
 * direction
 */
type LegacyMonsterItem = ItemBeforeFormat1 & {
  type: "monster";
  config: LegacyMonsterConfig;
};

const isLegacyMonster = (item: ItemBeforeFormat1): item is LegacyMonsterItem =>
  item.type === "monster";

/**
 * activate monsters that were active only while the player was near, as the
 * original campaign's were when that activation was removed.
 *
 * Needed for campaigns from v21 (released March 2026) and earlier.
 */
export const migrateWhilePlayerNearInPlace = (
  room: RoomBeforeFormat1,
): void => {
  for (const item of valuesIter(room.items)) {
    if (!isLegacyMonster(item)) {
      continue;
    }
    const { config } = item;
    if (config.activated === "while-player-near") {
      config.activated = "on";
    }
  }
};

/**
 * the monsters that gained a start direction in v25 - until then they started
 * facing towards
 */
const monstersWithoutStartDirection = new Set<LegacyMonsterKind>([
  "computerBot",
  "monkey",
]);

/**
 * give the monsters that started facing towards a start direction of towards.
 *
 * Needed for campaigns from v24 (released June 2026) and earlier.
 */
export const migrateMonsterStartDirectionInPlace = (
  room: RoomBeforeFormat1,
): void => {
  for (const item of valuesIter(room.items)) {
    if (!isLegacyMonster(item)) {
      continue;
    }
    const { config } = item;
    if (
      monstersWithoutStartDirection.has(config.which) &&
      config.startDirection === undefined
    ) {
      config.startDirection = "towards";
    }
  }
};

/**
 * a teleporter's condition as campaigns stored it while it was a path from the
 * root of the game's store
 */
type LegacyTeleporterStorePathConfig = {
  activatedOnStoreValue?:
    | `gameInPlay.planetsLiberated.${PlanetName}`
    | `planetsLiberated.${PlanetName}`;
};

/**
 * a teleporter's (fixed or portable) json as campaigns stored it while its
 * condition was a path from the root of the game's store
 */
type LegacyTeleporterItem = ItemBeforeFormat1 & {
  type: "portableTeleporter" | "teleporter";
  config: LegacyTeleporterStorePathConfig;
};

const isLegacyTeleporter = (
  item: ItemBeforeFormat1,
): item is LegacyTeleporterItem =>
  item.type === "teleporter" || item.type === "portableTeleporter";

const legacyStorePathPrefix = "gameInPlay.";

/**
 * give a teleporter's condition as a path into the game-in-play part of the
 * store.
 *
 * Needed for campaigns saved before 24 September 2025.
 */
export const migrateTeleporterStorePathInPlace = (
  room: RoomBeforeFormat1,
): void => {
  for (const item of valuesIter(room.items)) {
    if (!isLegacyTeleporter(item)) {
      continue;
    }
    const { config } = item;
    if (config.activatedOnStoreValue?.startsWith(legacyStorePathPrefix)) {
      config.activatedOnStoreValue = config.activatedOnStoreValue.slice(
        legacyStorePathPrefix.length,
      ) as `planetsLiberated.${PlanetName}`;
    }
  }
};

/**
 * a pickup's config as campaigns stored it before scrolls could hold their own
 * markdown, when every scroll showed a page of the manual
 */
type LegacyPickupConfig = {
  gives: string;
  page?: MarkdownPageName;
  source?: "inline" | "manual";
};

/**
 * a pickup's json as campaigns stored it before scrolls could hold their own
 * markdown
 */
type LegacyPickupItem = ItemBeforeFormat1 & {
  type: "pickup";
  config: LegacyPickupConfig;
};

const isLegacyPickup = (item: ItemBeforeFormat1): item is LegacyPickupItem =>
  item.type === "pickup";

/**
 * give scrolls that show a page of the manual their source.
 *
 * Needed for campaigns saved before 11 August 2025.
 */
export const migrateScrollSourceInPlace = (room: RoomBeforeFormat1): void => {
  for (const item of valuesIter(room.items)) {
    if (!isLegacyPickup(item)) {
      continue;
    }
    const { config } = item;
    if (config.page !== undefined && config.source === undefined) {
      config.source = "manual";
    }
  }
};

/**
 * a `modifies` entry as campaigns stored it before switches flipped the
 * switches ganged to them, or before turning monsters was a `switchedDirection`
 */
type LegacyModification = {
  expectType: string;
  flip?: true;
  switchedDirection?: DirectionXy4;
  leftState?: UnknownRecord & { setting?: unknown; facing?: Xyz };
  rightState?: UnknownRecord & { setting?: unknown; facing?: Xyz };
};

/**
 * a switch's, button's or timer's config, as far as its legacy `modifies`
 */
type LegacyControllerConfig = {
  modifies?: LegacyModification[];
};

/**
 * a switch's, button's or timer's json, as far as its legacy `modifies`
 */
type LegacyControllerItem = ItemBeforeFormat1 & {
  type: "button" | "switch" | "timer";
  config: LegacyControllerConfig;
};

const isLegacyController = (
  item: ItemBeforeFormat1,
): item is LegacyControllerItem =>
  item.type === "switch" || item.type === "button" || item.type === "timer";

/**
 * a gang (setting the other switch for each setting of this one) becomes a
 * flip, as the original campaign's gangs did
 */
const migrateSwitchGangInPlace = (modification: LegacyModification): void => {
  if (
    modification.expectType !== "switch" ||
    (modification.leftState?.setting === undefined &&
      modification.rightState?.setting === undefined)
  ) {
    return;
  }
  delete modification.leftState;
  delete modification.rightState;
  modification.flip = true;
};

/**
 * facings that alternate between opposite directions become the
 * `switchedDirection` of the left setting. Other facings have no equivalent
 */
const migrateMonsterFacingInPlace = (
  modification: LegacyModification,
): void => {
  const { expectType, leftState, rightState } = modification;
  if (
    expectType !== "monster" ||
    leftState?.facing === undefined ||
    rightState?.facing === undefined
  ) {
    return;
  }
  const direction = vectorClosestDirectionXy4(leftState.facing);
  if (
    direction === undefined ||
    !xyzEqual(leftState.facing, unitVectors[direction]) ||
    !xyzEqual(rightState.facing, unitVectors[oppositeDirection(direction)])
  ) {
    return;
  }
  modification.switchedDirection = direction;
  delete leftState.facing;
  delete rightState.facing;
  if (keys(leftState).length === 0) {
    delete modification.leftState;
  }
  if (keys(rightState).length === 0) {
    delete modification.rightState;
  }
};

/**
 * migrate what the switches, buttons and timers of a room json do: ganged
 * switches flip each other, and monsters turned by facing are turned by a
 * `switchedDirection`.
 *
 * Needed for campaigns saved before 24 August 2025 for ganged switches, and
 * from v26 (released July 2026) and earlier for facings.
 */
export const migrateModificationsInPlace = (room: RoomBeforeFormat1): void => {
  for (const item of valuesIter(room.items)) {
    if (!isLegacyController(item)) {
      continue;
    }
    const { modifies } = item.config;
    for (const modification of modifies ?? emptyArray) {
      migrateSwitchGangInPlace(modification);
      migrateMonsterFacingInPlace(modification);
    }
  }
};

/**
 * a switch as campaigns stored it, as far as whether it changes how the game
 * is drawn: a switch toggling the uncolourised setting becomes a button
 * cycling the sprites option
 */
type LegacyStoreControllerItem = ItemBeforeFormat1 & {
  type: "button" | "switch";
  config: {
    path?: string;
    initialSetting?: "left" | "right";
    action?: "nextSpritesOption";
  };
};

const isLegacySwitch = (
  item: ItemBeforeFormat1,
): item is LegacyStoreControllerItem => item.type === "switch";

/**
 * replace switches that toggled the uncolourised setting with buttons that
 * cycle the sprites option, which includes the uncolourised sprites - as the
 * original campaign's was replaced when that setting was.
 *
 * Needed for campaigns from v21 (released March 2026) and earlier.
 */
export const migrateUncolouriseSwitchInPlace = (
  room: RoomBeforeFormat1,
): void => {
  for (const item of valuesIter(room.items)) {
    if (!isLegacySwitch(item)) {
      continue;
    }
    if (item.config.path !== "displaySettings.uncolourised") {
      continue;
    }
    item.type = "button";
    delete item.config.path;
    delete item.config.initialSetting;
    item.config.action = "nextSpritesOption";
  }
};

/**
 * migrate a campaign saved before formats were recorded to format 1, the
 * format of v27. It may be in any older shape, so each migration here leaves
 * rooms already in the newer form untouched
 */
export const migrateToFormat1 = (campaign: CampaignToMigrate): void => {
  // the campaign's rooms are as saved before formats were recorded:
  for (const room of valuesIter(
    campaign.rooms as Record<string, RoomBeforeFormat1>,
  )) {
    migrateRoomSizeInPlace(room);
    migrateCeilingRelativePointInPlace(room);
    migrateMapLabelInPlace(room);
    migrateOffGridPositionsInPlace(room);
    migrateZeroLengthWallsInPlace(room);
    migrateWallTilesInPlace(room);
    migrateTowersInPlace(room);
    migrateVerticalLinksInPlace(room);
    migrateNonContiguousRelationshipInPlace(room);
    migrateWhilePlayerNearInPlace(room);
    migrateMonsterStartDirectionInPlace(room);
    migrateTeleporterStorePathInPlace(room);
    migrateScrollSourceInPlace(room);
    migrateModificationsInPlace(room);
    migrateUncolouriseSwitchInPlace(room);
  }
};
