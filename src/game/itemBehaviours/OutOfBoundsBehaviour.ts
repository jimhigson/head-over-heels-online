import {
  itemBehaviourKey,
  type ItemInPlay,
} from "../../model/itemInPlay/ItemInPlay";
import { deleteItemFromRoom } from "../gameState/mutators/deleteItemFromRoom";
import { playableResetAfterOutOfBounds } from "../gameState/mutators/playableLosesLife";
import type { ItemTouchEvent } from "../physics/handleTouch/ItemTouchEvent";
import { collisionOrderUntouchable } from "../physics/mechanicsConstants";
import { nonRenderingItemFixedZIndex } from "../render/sortZ/fixedZIndexes";
import { ItemBehaviour } from "./ItemBehaviour";

/**
 * if touched, the toucher is deleted out of the universe - it is detected as
 * out of bounds, eg falling below a room with no floor
 */
export class OutOfBoundsBehaviour extends ItemBehaviour {
  constructor() {
    super({
      fixedZIndex: nonRenderingItemFixedZIndex,
      isNonSolid: true,
    });
  }

  // well, ideally....
  override readonly collisionOrder = collisionOrderUntouchable;

  /**
   * the moving item is always the one that fell out of the room
   */
  override onTouch<RoomId extends string, RoomItemId extends string>(
    outOfBoundsItem: ItemInPlay<"outOfBounds", RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
    isMover: boolean,
  ): void {
    if (isMover) {
      super.onTouch(outOfBoundsItem, e, isMover);
      return;
    }
    const { movingItem, gameState, room } = e;
    if (movingItem[itemBehaviourKey].isPlayable(movingItem)) {
      console.warn(
        `an item of type ${movingItem.type} touched out of bounds and is being reset`,
      );
      playableResetAfterOutOfBounds(gameState, movingItem);
    } else {
      console.log(
        `an item of type ${movingItem.type} touched out of bounds and is being deleted`,
      );

      deleteItemFromRoom({ room, item: movingItem });
    }
  }
}
