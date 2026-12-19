import type { Constructor } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import {
  isFreeItem,
  type UnionOfAllItemInPlayTypes,
} from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { BaseItemState } from "../../model/itemInPlay/ItemState";
import type { DisappearingItemState } from "../../model/itemInPlay/ItemStateMap";
import type { ItemTypeWithDisappearingState } from "../../model/itemInPlay/ItemTypeWithDisappearingState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { Aabb, Xyz } from "../../utils/vectors/vectors";
import {
  restingZOverlapAllowed,
  spatiallyCheckStandingOn,
} from "../collision/checkStandingOn";
import type { ItemBehaviour } from "./ItemBehaviour";

type ItemWithDisappearingState<
  RoomId extends string,
  RoomItemId extends string,
> = ItemTypeUnion<ItemTypeWithDisappearingState, RoomId, RoomItemId>;

type ItemBehaviourClass = Constructor<ItemBehaviour>;

/**
 * disappears on being stood on, while the item's `disappearing` state says
 * so, for the types whose state holds one
 */
export const DisappearingStateMixin = <B extends ItemBehaviourClass>(Base: B) =>
  class DisappearingState extends Base {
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
      item: ItemWithDisappearingState<RoomId, RoomItemId>,
      toucher: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
      movementVector: Xyz,
    ): boolean {
      return (
        item.state.disappearing &&
        isFreeItem(toucher) &&
        // the movement's height is how far into the item the toucher may have
        // come while landing on it, or none if resting on it already:
        spatiallyCheckStandingOn(
          toucher,
          item,
          Math.max(Math.abs(movementVector.z), restingZOverlapAllowed),
        )
      );
    }
  };
