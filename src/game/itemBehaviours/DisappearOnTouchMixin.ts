import type { Constructor } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { UnionOfAllItemInPlayTypes } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { BaseItemState } from "../../model/itemInPlay/ItemState";
import type { DisappearingItemState } from "../../model/itemInPlay/ItemStateMap";
import type { ItemTypeWithDisappearingState } from "../../model/itemInPlay/ItemTypeWithDisappearingState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { Aabb, Xyz } from "../../utils/vectors/vectors";
import type { ItemBehaviour } from "./ItemBehaviour";

type ItemBehaviourClass = Constructor<ItemBehaviour>;

/**
 * disappears on any touch, while the item's `disappearing` state says so
 */
export const DisappearOnTouchMixin = <B extends ItemBehaviourClass>(Base: B) =>
  class DisappearOnTouch extends Base {
    override initialState<RoomId extends string, RoomItemId extends string>(
      jsonItem: JsonItemUnion<
        RoomId,
        RoomItemId,
        ItemTypeWithDisappearingState
      >,
      aabb: Aabb,
    ): BaseItemState<RoomItemId> & DisappearingItemState {
      return {
        ...super.initialState(jsonItem, aabb),
        disappearing: jsonItem.config.disappearing ?? false,
      };
    }

    override disappearing<RoomId extends string, RoomItemId extends string>(
      item: ItemTypeUnion<ItemTypeWithDisappearingState, RoomId, RoomItemId>,
      _toucher: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
      _movementVector: Xyz,
    ): boolean {
      return item.state.disappearing;
    }
  };
