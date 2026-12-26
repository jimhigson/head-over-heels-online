import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import {
  shadowBarrier,
  shadowBarrierFlipX,
} from "../render/shadows/shadowCastTextures";
import { DisappearingStateMixin } from "./DisappearingStateMixin";
import { ItemBehaviour } from "./ItemBehaviour";

export class BarrierBehaviour extends DisappearingStateMixin(ItemBehaviour) {
  constructor() {
    super({
      isCuboidWarped: true,
    });
  }

  /**
   * disappearing barriers disappear on any touch, not only on being stood on
   */
  override disappearing<RoomId extends string, RoomItemId extends string>(
    barrier: ItemTypeUnion<"barrier", RoomId, RoomItemId>,
  ): boolean {
    return barrier.state.disappearing;
  }

  override shadowCastTexture<RoomId extends string, RoomItemId extends string>(
    barrier: ItemTypeUnion<"barrier", RoomId, RoomItemId>,
  ) {
    return barrier.config.axis === "x" ? shadowBarrierFlipX : shadowBarrier;
  }
}
