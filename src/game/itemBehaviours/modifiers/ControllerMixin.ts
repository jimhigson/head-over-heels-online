import type { Constructor } from "type-fest";

import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import { itemBehaviourKey } from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { SwitchItemModificationUnion } from "../../../model/json/SwitchItemModificationUnion";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import type { RoomState } from "../../../model/RoomState";
import type { ItemBehaviour } from "../ItemBehaviour";

type ItemBehaviourClass = Constructor<ItemBehaviour>;

/**
 * whether a controls entry can switch the switches it targets, which switch
 * their own targets in turn
 */
const switchesSwitches = <RoomId extends string, RoomItemId extends string>(
  modification: SwitchItemModificationUnion<RoomId, RoomItemId>,
  /**
   * whether the controller is turning on
   */
  isOn: boolean,
) =>
  modification.expectType === "switch" &&
  (modification.gang !== undefined ||
    modification[`${isOn}State`]?.isOn !== undefined);

/**
 * what switches, buttons and timers all do: switch the items they control
 */
export const ControllerMixin = <B extends ItemBehaviourClass>(Base: B) =>
  class Controller extends Base {
    /**
     * find the items the controller controls, for each to change as it should
     * now that the controller has changed setting
     */
    protected switchControlledItems<
      RoomId extends string,
      RoomItemId extends string,
    >(
      controller: ItemTypeUnion<
        "button" | "switch" | "timer",
        RoomId,
        RoomItemId
      >,
      controls: SwitchItemModificationUnion<RoomId, RoomItemId>[],
      /**
       * whether the controller has turned on, rather than off
       */
      isOn: boolean,
      room: RoomState<RoomId, RoomItemId>,
      /**
       * the chain of items switched so far, to avoid infinite loops
       */
      visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>> = new Set(),
    ): void {
      // mark that we shouldn't switch this controller again:
      visited.add(controller);

      for (const modification of controls) {
        // loop here because there could be multiple items with the same jsonItemId
        for (const roomItem of roomItemsIterable(room.items)) {
          const { itemIds } = modification;

          if (roomItem.type !== modification.expectType) {
            continue;
          }

          if (
            !roomItem.jsonItemId ||
            // it is ok for itemIds to be undefined, in which case all items of the expected
            // type are impacted by the switch.
            (itemIds !== undefined && !itemIds.includes(roomItem.jsonItemId))
          ) {
            // skip items that are not targeted by this switch
            continue;
          }

          if (roomItem === undefined) {
            // item could have been deleted from the room (ie, be a disappearing block
            // that's already been stood on)
            continue;
          }

          // only switching switches chains on, so only it can loop:
          if (visited.has(roomItem) && switchesSwitches(modification, isOn)) {
            continue;
          }

          //mark that we shouldn't switch this room item again:
          visited.add(roomItem);

          roomItem[itemBehaviourKey].onControlledByOtherItem(
            roomItem,
            modification,
            isOn,
            room,
            visited,
          );
        }
      }
    }
  };
