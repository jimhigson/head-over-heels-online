import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import type { ItemInPlayType } from "../../../model/itemInPlay/ItemInPlay";
import type { RoomState } from "../../../model/RoomState";
import type { GameState } from "../../gameState/GameState";
import type { MechanicResult } from "../../physics/MechanicResult";
import { collisionOrderUntouchable } from "../../physics/mechanicsConstants";
import { nonRenderingItemFixedZIndex } from "../../render/sortZ/fixedZIndexes";
import { DisabledStateMixin } from "../DisabledStateMixin";
import { ItemBehaviour } from "../ItemBehaviour";
import { emitting } from "./emitting";

export class EmitterBehaviour extends DisabledStateMixin(ItemBehaviour) {
  constructor() {
    super({
      fixedZIndex: nonRenderingItemFixedZIndex,
      isNonSolid: true,
    });
  }

  override readonly collisionOrder = collisionOrderUntouchable;

  override mechanicResults<RoomId extends string, RoomItemId extends string>(
    emitter: ItemTypeUnion<"emitter", RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    gameState: GameState<RoomId>,
    deltaMS: number,
    _into: Array<MechanicResult<ItemInPlayType, RoomId, RoomItemId>>,
  ): void {
    if (!emitter.state.disabled) {
      emitting(emitter, room, gameState, deltaMS);
    }
  }
}
