import { collisionOrderProjectile } from "../physics/mechanicsConstants";
import { shadowSmallRound } from "../render/shadows/shadowCastTextures";
import { ItemBehaviour } from "./ItemBehaviour";

/**
 * doughnuts that Head has fired
 */
export class FiredDoughnutBehaviour extends ItemBehaviour {
  constructor() {
    super({
      shadowCastTexture: shadowSmallRound,
      isNonSolid: true,
    });
  }

  override readonly collisionOrder = collisionOrderProjectile;
}
