import type { Constructor } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { UnionOfAllItemInPlayTypes } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { BaseItemState } from "../../model/itemInPlay/ItemState";
import type { DisabledItemState } from "../../model/itemInPlay/ItemStateMap";
import type { ItemTypeWithConfigField } from "../../model/json/itemConfigEnumerableValuesTable";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { SwitchItemModification } from "../../model/json/SwitchItemModificationUnion";
import type { RoomState } from "../../model/RoomState";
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
export const DisabledMixin = <B extends ItemBehaviourClass>(Base: B) =>
  class Disabled extends Base {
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

    /**
     * the entry's `disabled` is whether the item is disabled while its
     * controller is on; it is the opposite while the controller is off
     */
    override onControlledByOtherItem<
      RoomId extends string,
      RoomItemId extends string,
    >(
      item: ItemWithDisabledState<RoomId, RoomItemId>,
      modification: SwitchItemModification<
        ItemTypeWithConfigField<"disabled">,
        RoomId,
        RoomItemId
      >,
      isOn: boolean,
      room: RoomState<RoomId, RoomItemId>,
      visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
    ): void {
      const wasDisabled = item.state.disabled;

      super.onControlledByOtherItem(item, modification, isOn, room, visited);
      if (modification.disabled !== undefined) {
        item.state.disabled = isOn === modification.disabled;
      }

      if (wasDisabled && !item.state.disabled) {
        this.onEnabled(item, room);
      }
    }
  };
