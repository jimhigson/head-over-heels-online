import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import { itemBehaviourKey } from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { SwitchItemModificationUnion } from "../../../model/json/SwitchItemModificationUnion";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import type { RoomState } from "../../../model/RoomState";
import { applyControlsEntry } from "./applyControlsEntry";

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

export const applyControlsList = <
  RoomId extends string,
  RoomItemId extends string,
>(
  modifications: SwitchItemModificationUnion<RoomId, RoomItemId>[],
  /**
   * whether the instigator is turning on
   */
  isOn: boolean,
  instigator: ItemTypeUnion<"button" | "switch" | "timer", RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
  visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>> = new Set(),
) => {
  // mark that we shouldn't switch this controller again:
  visited.add(instigator);

  for (const modification of modifications) {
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

      const previousState = roomItem.state;
      applyControlsEntry(modification, isOn, roomItem, room);

      //mark that we shouldn't switch this room item again:
      visited.add(roomItem);

      // the modified item reacts in turn - eg a switch switching its own targets:
      roomItem[itemBehaviourKey].onModified(
        roomItem,
        previousState,
        room,
        visited,
      );
    }
  }
};
