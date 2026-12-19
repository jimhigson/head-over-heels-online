import type { UnknownRecord } from "type-fest";

import { valuesIter } from "../../utils/entries";
import type { AnyRoomJson } from "../RoomJson";
import { roomJsonItemsIterable } from "../RoomJsonItemIterators";
import {
  isLegacyMonsterKind,
  type LegacyMonsterKind,
} from "./legacyMonsterKinds";

/**
 * a `controls` entry, which campaigns and saves made before each kind of
 * monster was its own type may give an `expectType` of "monster"
 */
type LegacyControlsEntry = UnknownRecord & {
  expectType: string;
  itemIds?: string[];
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config). Switches for user settings control no items
 */
type LegacyControllerConfig = UnknownRecord & {
  controls?: LegacyControlsEntry[];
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
  entry: LegacyControlsEntry,
  room: AnyRoomJson,
): LegacyControlsEntry[] =>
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
  config: LegacyControllerConfig,
  /**
   * the json of the room the controller is in
   */
  room: AnyRoomJson,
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
export const migrateMonsterControlsInPlace = (room: AnyRoomJson): void => {
  for (const { config } of roomJsonItemsIterable(
    room,
    "switch",
    "button",
    "timer",
  )) {
    migrateControllerMonsterControlsInPlace(config, room);
  }
};
