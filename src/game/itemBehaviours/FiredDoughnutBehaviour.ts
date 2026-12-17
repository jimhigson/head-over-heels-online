import { collisionOrderProjectile } from "../physics/mechanicsConstants";
import { shadowSmallRound } from "../render/shadows/shadowCastTextures";
import { DisappearingStateMixin } from "./DisappearingStateMixin";
import { ItemBehaviour } from "./ItemBehaviour";

/**
 * doughnuts that Head has fired
 */
export class FiredDoughnutBehaviour extends DisappearingStateMixin(
  ItemBehaviour,
) {
  constructor() {
    super({
      shadowCastTexture: shadowSmallRound,
      isNonSolid: true,
    });
  }

  override readonly collisionOrder = collisionOrderProjectile;
}
