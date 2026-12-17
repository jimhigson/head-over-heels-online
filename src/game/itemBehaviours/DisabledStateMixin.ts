import type { Constructor } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { ItemTypeWithConfigField } from "../../model/json/itemConfigEnumerableValuesTable";
import type { ItemBehaviour } from "./ItemBehaviour";

type ItemWithDisabledState<
  RoomId extends string,
  RoomItemId extends string,
> = ItemTypeUnion<ItemTypeWithConfigField<"disabled">, RoomId, RoomItemId>;

type ItemBehaviourClass = Constructor<ItemBehaviour>;

/**
 * disabled while the item's `disabled` state says so, for the types configured
 * with a `disabled`
 */
export const DisabledStateMixin = <B extends ItemBehaviourClass>(Base: B) =>
  class DisabledState extends Base {
    override isDisabled<RoomId extends string, RoomItemId extends string>(
      item: ItemWithDisabledState<RoomId, RoomItemId>,
    ): boolean {
      return item.state.disabled;
    }
  };
