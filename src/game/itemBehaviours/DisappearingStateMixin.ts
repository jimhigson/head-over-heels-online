import type { Constructor } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { Disappear } from "../../model/Disappear";
import type { ItemTypeWithDisappearingState } from "../../model/itemInPlay/ItemTypeWithDisappearingState";
import type { ItemBehaviour } from "./ItemBehaviour";

type ItemWithDisappearingState<
  RoomId extends string,
  RoomItemId extends string,
> = ItemTypeUnion<ItemTypeWithDisappearingState, RoomId, RoomItemId>;

type ItemBehaviourClass = Constructor<ItemBehaviour>;

/**
 * disappears as the item's `disappearing` state says, for the types whose
 * state holds one
 */
export const DisappearingStateMixin = <B extends ItemBehaviourClass>(Base: B) =>
  class DisappearingState extends Base {
    override disappearing<RoomId extends string, RoomItemId extends string>(
      item: ItemWithDisappearingState<RoomId, RoomItemId>,
    ): Disappear | null {
      return item.state.disappearing;
    }
  };
