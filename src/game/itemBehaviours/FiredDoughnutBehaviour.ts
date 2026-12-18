import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import { itemBehaviourKey } from "../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import { unitVectors } from "../../utils/vectors/unitVectors";
import { type Aabb, scaleXyz } from "../../utils/vectors/vectors";
import {
  collisionOrderProjectile,
  moveSpeedPixPerMs,
} from "../physics/mechanicsConstants";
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

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "firedDoughnut">,
    aabb: Aabb,
  ): ItemState<"firedDoughnut", RoomId, RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      vels: {
        fired: scaleXyz(
          unitVectors[jsonItem.config.direction],
          moveSpeedPixPerMs.firedDoughnut,
        ),
      },
    };
  }

  /**
   * fired doughnuts disappear on touching anything but Head, who fires them,
   * other fired doughnuts, or non-solid items, which they pass through
   */
  override disappearing<RoomId extends string, RoomItemId extends string>(
    doughnut: ItemTypeUnion<"firedDoughnut", RoomId, RoomItemId>,
    toucher: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): boolean {
    return !(
      toucher.type === "head" ||
      toucher.type === "headOverHeels" ||
      toucher.type === "firedDoughnut" ||
      toucher[itemBehaviourKey].isNonSolid(toucher, doughnut)
    );
  }
}
