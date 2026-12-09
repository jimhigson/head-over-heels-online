import type { OverrideProperties, UnknownRecord } from "type-fest";

import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import { itemBehaviourKey } from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { SwitchItemModificationUnion } from "../../../model/json/SwitchConfig";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import type { RoomState } from "../../../model/RoomState";
import { getNewStateForControlledItem } from "./getNewStateForControlledItem";

export const applyModifiesList = <
  RoomId extends string,
  RoomItemId extends string,
>(
  modifiesList: SwitchItemModificationUnion<RoomId, RoomItemId>[],
  /**
   * whether the instigator is turning on
   */
  isOn: boolean,
  instigator: ItemTypeUnion<"button" | "switch" | "timer", RoomId, RoomItemId>,
  room: Pick<RoomState<RoomId, RoomItemId>, "items" | "roomTime">,
  visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>> = new Set(),
) => {
  // mark that we shouldn't flip this switch again:
  visited.add(instigator);

  for (const modifiesItem of modifiesList) {
    // loop here because there could be multiple items with the same jsonItemId
    for (const roomItem of roomItemsIterable(room.items)) {
      const { targets } = modifiesItem;

      if (roomItem.type !== modifiesItem.expectType) {
        continue;
      }

      if (
        !roomItem.jsonItemId ||
        // it is ok for targets to be undefined, in which case all items of the expected
        // type are impacted by the switch.
        (targets !== undefined && !targets.includes(roomItem.jsonItemId))
      ) {
        // skip items that are not targeted by this switch
        continue;
      }

      if (roomItem === undefined) {
        // item could have been deleted from the room (ie, be a disappearing block
        // that's already been stood on)
        continue;
      }

      // only flips chain on, so only they can loop:
      if ("flip" in modifiesItem && visited.has(roomItem)) {
        continue;
      }

      const targetItemCast = roomItem as OverrideProperties<
        typeof roomItem,
        { state: UnknownRecord }
      >;

      const newState = getNewStateForControlledItem(
        modifiesItem,
        isOn,
        roomItem,
        room.roomTime,
      );

      // loop the states to modify:
      targetItemCast.state = {
        ...roomItem.state,
        ...newState,
        switchedAtRoomTime: room.roomTime,
        controllerTurnedOn: isOn,
      };

      if ("activated" in newState && newState.activated === true) {
        roomItem[itemBehaviourKey].onActivated(roomItem, room);
      }

      //mark that we shouldn't flip this room item again:
      visited.add(roomItem);

      // the modified item reacts in turn - eg a switch flipping its own targets:
      roomItem[itemBehaviourKey].onModified(
        roomItem,
        modifiesItem,
        room,
        visited,
      );
    }
  }
};
