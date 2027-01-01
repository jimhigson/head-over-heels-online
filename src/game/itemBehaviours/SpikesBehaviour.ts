import { collisionOrderDeadlyFromAbove } from "../physics/mechanicsConstants";
import { shadowFullBlock } from "../render/shadows/shadowCastTextures";
import { ItemBehaviour } from "./ItemBehaviour";

export class SpikesBehaviour extends ItemBehaviour {
  constructor() {
    super({
      shadowCastTexture: shadowFullBlock,
      isCuboidWarped: true,
    });
  }

  override readonly collisionOrder = collisionOrderDeadlyFromAbove;

  /**
   * deadly only from above
   */
  override isDeadlyToStandOn(): boolean {
    return true;
  }
}
