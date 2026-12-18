import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { ItemState } from "../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import { unitVectors } from "../../utils/vectors/unitVectors";
import type { Aabb } from "../../utils/vectors/vectors";
import {
  collisionOrderMoveable,
  terminalVelocityPixPerMs,
} from "../physics/mechanicsConstants";
import { FreeItemBehaviour } from "./freeItem/FreeItemBehaviour";

/**
 * the (non-playable) characters in the final room
 */
export class SceneryPlayerBehaviour extends FreeItemBehaviour {
  constructor() {
    super({
      castsShadowWhileStoodOn: true,
      isPortable: true,
    });
  }

  override readonly collisionOrder = collisionOrderMoveable;

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "sceneryPlayer">,
    aabb: Aabb,
  ): ItemState<"sceneryPlayer", RoomId, RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      visualFacingVector: unitVectors[jsonItem.config.direction],
    };
  }

  override terminalFallVelocity<
    RoomId extends string,
    RoomItemId extends string,
  >(sceneryPlayer: ItemTypeUnion<"sceneryPlayer", RoomId, RoomItemId>): number {
    // head glides, so falls slower
    return sceneryPlayer.config.which === "heels" ?
        super.terminalFallVelocity(sceneryPlayer)
      : terminalVelocityPixPerMs.glide;
  }
}
