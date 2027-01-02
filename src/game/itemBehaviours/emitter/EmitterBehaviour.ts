import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import type { ItemInPlayType } from "../../../model/itemInPlay/ItemInPlay";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../../model/json/JsonItem";
import type { RoomState } from "../../../model/RoomState";
import { pick } from "../../../utils/pick";
import type { Aabb } from "../../../utils/vectors/vectors";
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

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "emitter">,
    aabb: Aabb,
  ): ItemState<"emitter", RoomId, RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      ...pick(
        jsonItem.config,
        "delay",
        "emits",
        "maximum",
        "maximumAtOnce",
        "period",
      ),
      lastEmittedAtRoomTime:
        (jsonItem.config.delay ?? jsonItem.config.period) -
        jsonItem.config.period,
      quantityEmitted: 0,
    };
  }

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
