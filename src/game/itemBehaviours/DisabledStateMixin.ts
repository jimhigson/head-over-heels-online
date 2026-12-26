import type { Constructor } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { BaseItemState } from "../../model/itemInPlay/ItemState";
import type { DisabledItemState } from "../../model/itemInPlay/ItemStateMap";
import type { ItemTypeWithConfigField } from "../../model/json/itemConfigEnumerableValuesTable";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { Aabb } from "../../utils/vectors/vectors";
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
    override initialState<RoomId extends string, RoomItemId extends string>(
      jsonItem: JsonItemUnion<
        RoomId,
        RoomItemId,
        ItemTypeWithConfigField<"disabled">
      >,
      aabb: Aabb,
    ): BaseItemState<RoomItemId> & DisabledItemState {
      return {
        ...super.initialState(jsonItem, aabb),
        disabled: jsonItem.config.disabled ?? false,
      };
    }

    override isDisabled<RoomId extends string, RoomItemId extends string>(
      item: ItemWithDisabledState<RoomId, RoomItemId>,
    ): boolean {
      return item.state.disabled;
    }
  };
