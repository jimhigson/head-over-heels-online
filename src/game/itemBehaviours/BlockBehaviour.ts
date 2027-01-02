import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import { tickOrderPlainSolid } from "../physics/mechanicsConstants";
import {
  shadowFullBlock,
  shadowSmallRound,
} from "../render/shadows/shadowCastTextures";
import { DisappearOnStandMixin } from "./DisappearOnStandMixin";
import { ItemBehaviour } from "./ItemBehaviour";

export class BlockBehaviour extends DisappearOnStandMixin(ItemBehaviour) {
  constructor() {
    super();
  }

  override readonly tickOrder = tickOrderPlainSolid;

  override shadowCastTexture<RoomId extends string, RoomItemId extends string>(
    block: ItemTypeUnion<"block", RoomId, RoomItemId>,
  ) {
    return block.config.style === "tower" ? shadowSmallRound : shadowFullBlock;
  }

  override isCuboidWarped<RoomId extends string, RoomItemId extends string>(
    block: ItemTypeUnion<"block", RoomId, RoomItemId>,
  ): boolean {
    // towers' art is a repeated column, not a single box, so would distort:
    return block.config.style !== "tower";
  }
}
