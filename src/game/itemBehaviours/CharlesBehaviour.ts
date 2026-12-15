import { collisionOrders } from "../physics/mechanicsConstants";
import { shadowSmallRound } from "../render/shadows/shadowCastTextures";
import { DisabledStateMixin } from "./DisabledStateMixin";
import { FreeItemBehaviour } from "./freeItem/FreeItemBehaviour";

/**
 * the bots moved about by joysticks
 */
export class CharlesBehaviour extends DisabledStateMixin(FreeItemBehaviour) {
  constructor() {
    super({
      shadowCastTexture: shadowSmallRound,
      mass: 3,
      collisionOrder: collisionOrders.movementControl,
    });
  }
}
