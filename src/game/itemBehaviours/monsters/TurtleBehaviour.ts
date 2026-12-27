import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { SwitchItemModification } from "../../../model/json/SwitchItemModificationUnion";
import type { RoomState } from "../../../model/RoomState";
import { MonsterBehaviour } from "./MonsterBehaviour";

const oppositeSense = {
  clockwise: "anticlockwise",
  anticlockwise: "clockwise",
} as const;

export class TurtleBehaviour extends MonsterBehaviour {
  /**
   * the entry's `sense` is the way round the turtle goes while its controller is
   * on; it goes the other way round while the controller is off
   */
  override onControlledByOtherItem<
    RoomId extends string,
    RoomItemId extends string,
  >(
    turtle: ItemTypeUnion<"turtle", RoomId, RoomItemId>,
    modification: SwitchItemModification<"turtle", RoomId, RoomItemId>,
    isOn: boolean,
    room: RoomState<RoomId, RoomItemId>,
    visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
  ): void {
    super.onControlledByOtherItem(turtle, modification, isOn, room, visited);

    const { sense } = modification;
    if (sense !== undefined) {
      turtle.state.locomotion = isOn ? sense : oppositeSense[sense];
      this.matchBehaviourToLocomotion(turtle);
    }
  }
}
