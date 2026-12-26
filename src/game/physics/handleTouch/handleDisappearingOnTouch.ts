import type { Disappear } from "../../../model/Disappear";
import {
  itemBehaviourKey,
  type ItemInPlayType,
} from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import { makeItemFadeOut } from "../../gameState/mutators/makeItemFadeOut";
import { removeStandingOn } from "../../gameState/mutators/standingOn/removeStandingOn";
import { setStandingOnWithoutRemovingOldFirst } from "../../gameState/mutators/standingOn/setStandingOnWithoutRemovingOldFirst";
import { applyMechanicsResults } from "../../mainLoop/applyMechanicsResults";
import type { MechanicResult } from "../MechanicResult";
import { jumping } from "../mechanics/jumping";
import { walking } from "../mechanics/walking";
import { type ItemTouchEvent, movingItemIsPlayable } from "./ItemTouchEvent";
import { touchTriggersOnStand } from "./touchTriggersOnStand";

// buffer for writing into when we don't need the result
const unusedBuffer = { x: 0, y: 0, z: 0 };

/**
 * either item of a touch may disappear on being touched
 */
export const handleDisappearingOnTouch = <
  RoomId extends string,
  RoomItemId extends string,
>(
  e: ItemTouchEvent<RoomId, RoomItemId>,
) => {
  const touchedItemDisappear = e.touchedItem[itemBehaviourKey].disappearing(
    e.touchedItem,
  );
  if (touchedItemDisappear !== null) {
    handleItemTouchingDissapearing(e, touchedItemDisappear);
  }
  // is the thing that moved has disappearing (more unusual case but could be a powerup falling on player for example,
  // flip and treat like it is the thing that was touched):
  // this could even mean that the 'wall' touches a firedDoughnut when the doughnut (which is dissapearing on touch)
  // hits the wall
  const movingItemDisappear = e.movingItem[itemBehaviourKey].disappearing(
    e.movingItem,
  );
  if (
    movingItemDisappear !== null &&
    // solid check: eg, firedDoughnuts don't disappear on touching the stopAutowalk in front of a door
    !e.touchedItem[itemBehaviourKey].isNonSolid(e.touchedItem, e.movingItem)
  ) {
    handleItemTouchingDissapearing(
      {
        ...e,
        movingItem: e.touchedItem,
        touchedItem: e.movingItem,
      },
      movingItemDisappear,
    );
  }
};

const handleItemTouchingDissapearing = <
  RoomId extends string,
  RoomItemId extends string,
>(
  e: ItemTouchEvent<RoomId, RoomItemId>,
  /**
   * how the touched item disappears
   */
  disappear: Disappear,
) => {
  if (
    // TODO: this could probably be replaced with a more generic 'notByType' like 'byType'
    e.touchedItem.type === "firedDoughnut" &&
    (e.movingItem.type === "head" ||
      e.movingItem.type === "headOverHeels" ||
      e.movingItem.type === "firedDoughnut")
  ) {
    // special case - head can't collide with his own doughnuts as he fires them,
    // and the previous doughnut can't collide with the next one
    return;
  }

  const shouldDisappear =
    // needs to not care about the type, or be touched by the right type:
    (disappear.byType === undefined ||
      disappear.byType.includes(e.movingItem.type)) &&
    // needs to be either touched, or onStand and stood on:
    (disappear.on === "touch" ||
      (disappear.on === "stand" && touchTriggersOnStand(e)));

  if (shouldDisappear) {
    if (
      touchTriggersOnStand(e) &&
      movingItemIsPlayable(e) &&
      // an approx test for if we are landing on top - could
      // jumping off it. Shouldn't be able to jump off something that's not
      // below us
      e.movementVector.z < 0
    ) {
      // before setting standing on, we need to remove any existing standing on
      // to avoid broken two-way linking:
      removeStandingOn(e.movingItem, e.room);
      setStandingOnWithoutRemovingOldFirst({
        above: e.movingItem,
        below: e.touchedItem as UnionOfAllItemInPlayTypes<RoomId>,
      });
      const controlMechanicalResults: Array<
        MechanicResult<ItemInPlayType, RoomId, RoomItemId>
      > = [];
      jumping(e.movingItem, e.room, e.gameState, controlMechanicalResults);
      // jumping is no use without also walking - eg, heels needs to be able to head forward at the
      // start of a jump or she will come to a stop after a few jumps:
      controlMechanicalResults.push(
        walking(e.movingItem, e.room, e.gameState, e.deltaMS),
      );
      applyMechanicsResults(
        unusedBuffer,
        e.movingItem,
        e.room,
        controlMechanicalResults,
      );
    }

    makeItemFadeOut(e);
  }
};
