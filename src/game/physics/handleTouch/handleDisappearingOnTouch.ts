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
  if (
    e.touchedItem[itemBehaviourKey].disappearing(
      e.touchedItem,
      e.movingItem,
      e.movementVector,
    )
  ) {
    touchedItemDisappears(e);
  }
  // is the thing that moved has disappearing (more unusual case but could be a powerup falling on player for example,
  // flip and treat like it is the thing that was touched):
  // this could even mean that the 'wall' touches a firedDoughnut when the doughnut (which is dissapearing on touch)
  // hits the wall
  if (
    e.movingItem[itemBehaviourKey].disappearing(
      e.movingItem,
      e.touchedItem,
      e.movementVector,
    )
  ) {
    touchedItemDisappears({
      ...e,
      movingItem: e.touchedItem,
      touchedItem: e.movingItem,
    });
  }
};

/**
 * the touched item fades out, and a playable landing on it jumps off it
 */
const touchedItemDisappears = <
  RoomId extends string,
  RoomItemId extends string,
>(
  e: ItemTouchEvent<RoomId, RoomItemId>,
) => {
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
};
