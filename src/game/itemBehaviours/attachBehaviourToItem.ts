import type { DistributedOmit } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import {
  itemBehaviourKey,
  type ItemBehaviourKey,
  type ItemInPlayConfig,
  type ItemInPlayType,
} from "../../model/itemInPlay/ItemInPlay";
import type { LocomotiveItemType } from "../../model/json/itemConfigEnumerableValuesTable";
import type { ItemBehaviour } from "./ItemBehaviour";

/**
 * an item type and its config, as a parameter list - so checking the type
 * narrows the config
 */
export type ItemTypeAndConfigArgs = {
  [T in ItemInPlayType]: [type: T, config: ItemInPlayConfig<T>];
}[ItemInPlayType];

/**
 * an item in play, without its behaviour
 */
type ItemWithoutBehaviour<
  T extends ItemInPlayType,
  RoomId extends string,
  RoomItemId extends string,
> = DistributedOmit<ItemTypeUnion<T, RoomId, RoomItemId>, ItemBehaviourKey>;

/**
 * gives the behaviour for items
 */
export type ItemBehaviourCache = {
  /**
   * for any item type and config
   */
  forTypeAndConfig(...typeAndConfig: ItemTypeAndConfigArgs): ItemBehaviour;
  /**
   * for an item that moves itself, by the locomotion its state holds
   */
  forLocomotiveItem<RoomId extends string, RoomItemId extends string>(
    locomotiveItem: ItemWithoutBehaviour<
      LocomotiveItemType,
      RoomId,
      RoomItemId
    >,
  ): ItemBehaviour;
};

/*
 * this module imports no behaviours: the cache registers itself when an
 * entry point imports it, so code that creates items depends only on this
 */
let maybeItemBehaviourCache: ItemBehaviourCache | undefined;

export const registerItemBehaviourCache = (
  itemBehaviourCache: ItemBehaviourCache,
): void => {
  maybeItemBehaviourCache = itemBehaviourCache;
};

/**
 * the behaviour for items of this type and config - for writing into a new
 * item's literal, so the item has its final shape from the start
 */
const registeredItemBehaviourCache = (): ItemBehaviourCache => {
  if (import.meta.env.DEV && maybeItemBehaviourCache === undefined) {
    throw new Error(
      "no behaviours registered - the entry point must import itemBehaviourCache",
    );
  }
  return maybeItemBehaviourCache!;
};

export const getBehaviourForItemTypeAndConfig = <T extends ItemInPlayType>(
  type: T,
  config: ItemInPlayConfig<T>,
): ItemBehaviour =>
  registeredItemBehaviourCache().forTypeAndConfig(
    // a generic T can't narrow its config, so it is handed over as the union:
    ...([type, config] as ItemTypeAndConfigArgs),
  );

/**
 * the behaviour for an item that moves itself, by the locomotion its state
 * holds - which controllers can change from its config's
 */
export const getBehaviourForLocomotiveItem = <
  RoomId extends string,
  RoomItemId extends string,
>(
  locomotiveItem: ItemWithoutBehaviour<LocomotiveItemType, RoomId, RoomItemId>,
): ItemBehaviour =>
  registeredItemBehaviourCache().forLocomotiveItem(locomotiveItem);

const isLocomotiveItem = <RoomId extends string, RoomItemId extends string>(
  item: ItemWithoutBehaviour<ItemInPlayType, RoomId, RoomItemId>,
): item is ItemWithoutBehaviour<LocomotiveItemType, RoomId, RoomItemId> =>
  "locomotion" in item.state;

const getBehaviourForItem = <RoomId extends string, RoomItemId extends string>(
  item: ItemWithoutBehaviour<ItemInPlayType, RoomId, RoomItemId>,
): ItemBehaviour =>
  isLocomotiveItem(item) ?
    getBehaviourForLocomotiveItem(item)
  : getBehaviourForItemTypeAndConfig(item.type, item.config);

/**
 * an existing item (eg from a saved game), with its behaviour attached
 */
export const attachBehaviourToItem = <
  T extends ItemInPlayType,
  RoomId extends string,
  RoomItemId extends string,
>(
  item: ItemWithoutBehaviour<T, RoomId, RoomItemId>,
): ItemTypeUnion<T, RoomId, RoomItemId> =>
  // shallow clone to avoid an object type change - the original object will be short-lived
  // per-object that we create and handled by GC as young generation cleanup
  ({
    ...item,
    [itemBehaviourKey]: getBehaviourForItem(item),
  }) as ItemTypeUnion<T, RoomId, RoomItemId>;
