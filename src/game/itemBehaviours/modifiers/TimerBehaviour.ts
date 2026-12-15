import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import type { ItemInPlayType } from "../../../model/itemInPlay/ItemInPlay";
import type { RoomState } from "../../../model/RoomState";
import type { GameState } from "../../gameState/GameState";
import type { MechanicResult } from "../../physics/MechanicResult";
import { periodicItemShouldAct } from "../../physics/mechanics/periodicItemShouldAct";
import { collisionOrderUntouchable } from "../../physics/mechanicsConstants";
import { nonRenderingItemFixedZIndex } from "../../render/sortZ/fixedZIndexes";
import { DisabledStateMixin } from "../DisabledStateMixin";
import { ItemBehaviour } from "../ItemBehaviour";
import { applyControlsList } from "./applyControlsList";

export class TimerBehaviour extends DisabledStateMixin(ItemBehaviour) {
  constructor() {
    super({
      fixedZIndex: nonRenderingItemFixedZIndex,
      isNonSolid: true,
    });
  }

  override readonly collisionOrder = collisionOrderUntouchable;

  /**
   * timers only keep time - they have no place in the room's space
   */
  override isPositionless<RoomId extends string, RoomItemId extends string>(
    _timer: ItemTypeUnion<"timer", RoomId, RoomItemId>,
  ): _timer is ItemTypeUnion<"timer", RoomId, RoomItemId> {
    return true;
  }

  override mechanicResults<RoomId extends string, RoomItemId extends string>(
    timer: ItemTypeUnion<"timer", RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
    _deltaMS: number,
    _into: Array<MechanicResult<ItemInPlayType, RoomId, RoomItemId>>,
  ): void {
    const { state } = timer;

    if (
      !state.disabled &&
      periodicItemShouldAct(
        {
          delay: state.delay,
          period: state.period,
          lastActedAtRoomTime: state.lastFiredAtRoomTime,
        },
        room.roomTime,
      )
    ) {
      const isOn = !state.isOn;
      state.isOn = isOn;

      applyControlsList(state.controls, isOn, timer, room);

      // the timer may have modified itself, which replaces its state object:
      timer.state.lastFiredAtRoomTime = room.roomTime;
    }
  }
}
