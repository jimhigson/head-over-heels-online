import type { Constructor } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import {
  isFreeItem,
  type UnionOfAllItemInPlayTypes,
} from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemTypeWithDisappearingState } from "../../model/itemInPlay/ItemTypeWithDisappearingState";
import type { Xyz } from "../../utils/vectors/vectors";
import {
  restingZOverlapAllowed,
  spatiallyCheckStandingOn,
} from "../collision/checkStandingOn";
import { DisappearOnTouchMixin } from "./DisappearOnTouchMixin";
import type { ItemBehaviour } from "./ItemBehaviour";

type ItemBehaviourClass = Constructor<ItemBehaviour>;

/**
 * disappears on being stood on, but no other touch, while the item's
 * `disappearing` state says so
 */
export const DisappearOnStandMixin = <B extends ItemBehaviourClass>(Base: B) =>
  class DisappearOnStand extends DisappearOnTouchMixin(Base) {
    override disappearing<RoomId extends string, RoomItemId extends string>(
      item: ItemTypeUnion<ItemTypeWithDisappearingState, RoomId, RoomItemId>,
      toucher: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
      movementVector: Xyz,
    ): boolean {
      return (
        super.disappearing(item, toucher, movementVector) &&
        isFreeItem(toucher) &&
        // the movement's height is how far into the item the toucher may have
        // come while landing on it, or none if resting on it already:
        spatiallyCheckStandingOn(
          toucher,
          item,
          Math.max(Math.abs(movementVector.z), restingZOverlapAllowed),
        )
      );
    }
  };
