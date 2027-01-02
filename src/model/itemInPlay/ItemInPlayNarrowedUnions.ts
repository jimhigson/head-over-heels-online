import type { Merge } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { SceneryName } from "../../sprites/planets";
import type { CharacterName } from "../modelTypes";
import type { ItemInPlay, ItemInPlayType } from "./ItemInPlay";

/**
 * this file has some specialised narrowed-down unions for items in play
 * that are needed in some places where references to items with specific
 * abilities are needed
 */

/**
 * the same items, but with union configs distributed up to a union at the
 * top level
 */
type ByConfig<Item extends { config: unknown }> =
  Item extends unknown ?
    Item["config"] extends infer Config ?
      Config extends unknown ?
        Merge<Item, { config: Config }>
      : never
    : never
  : never;

/**
 * All Item types as a union
 */
export type UnionOfAllItemInPlayTypes<
  RoomId extends string = string,
  RoomItemId extends string = string,
  ScN extends SceneryName = SceneryName,
> = ItemTypeUnion<ItemInPlayType, RoomId, RoomItemId, ScN>;

/**
 * an item whose position is irrelevant, so is not spatially indexed
 */
export type PositionlessItem<
  RoomId extends string,
  RoomItemId extends string,
> = ItemTypeUnion<"timer", RoomId, RoomItemId>;

/**
 * an item that can modify other items in its room: a switch, button or timer,
 * whose `controls` lists the changes it makes.
 *
 * Excludes joysticks. Their `controls` are only the ids of the items they move,
 * and can be left out
 */
export type InRoomModifierItem<
  RoomId extends string,
  RoomItemId extends string,
> = Extract<
  ByConfig<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
  { config: { controls: unknown } }
>;

/**
 * whether this item can modify other items in its room, as the
 * InRoomModifierItem type defines it - so never a joystick
 */
export const isInRoomModifierItem = <
  RoomId extends string,
  RoomItemId extends string,
>(
  item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
): item is InRoomModifierItem<RoomId, RoomItemId> =>
  item.type !== "joystick" && "controls" in item.config;

/**
 * items that slide when pushed - their state has a sliding velocity
 */
export type SlidingItem<
  RoomId extends string = string,
  RoomItemId extends string = string,
> = Extract<
  UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  { state: { vels: { sliding: unknown } } }
>;

export type PlayableItem<
  C extends CharacterName = CharacterName,
  RoomId extends string = string,
  RoomItemId extends string = string,
> =
  | (C extends "head" ? ItemInPlay<"head", RoomId, RoomItemId> : never)
  | (C extends "headOverHeels" ? ItemInPlay<"headOverHeels", RoomId, RoomItemId>
    : never)
  | (C extends "heels" ? ItemInPlay<"heels", RoomId, RoomItemId> : never);

/**
 * items that are free to move - by falling, being pushed, or being carried
 * along by whatever they stand on - their state has free-item fields
 */
export type FreeItem<
  RoomId extends string = string,
  RoomItemId extends string = string,
  ScN extends SceneryName = SceneryName,
> = Extract<
  UnionOfAllItemInPlayTypes<RoomId, RoomItemId, ScN>,
  { state: { latentMovement: unknown } }
>;
export type FreeItemTypes = FreeItem["type"];

/**
 * free items are moved by gravity, by pushes, and by other items they ride on
 */
export const isFreeItem = <RoomId extends string, RoomItemId extends string>(
  item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
): item is FreeItem<RoomId, RoomItemId> => {
  // narrowing by shape: duck-typed, so always in step with the types above
  return "latentMovement" in item.state;
};
