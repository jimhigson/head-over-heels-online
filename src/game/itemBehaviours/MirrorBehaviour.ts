import type { ItemInPlay } from "../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { SwitchItemModification } from "../../model/json/SwitchItemModificationUnion";
import { flippedMirrorOrientation } from "../../model/MirrorOrientation";
import type { RoomState } from "../../model/RoomState";
import { neverTime } from "../../utils/neverTime";
import type { Aabb } from "../../utils/vectors/vectors";
import type { ItemTouchEvent } from "../physics/handleTouch/ItemTouchEvent";
import {
  collisionOrderToggledOnTouch,
  switchMinTimeBetweenToggleMs,
} from "../physics/mechanicsConstants";
import { shadowFullBlock } from "../render/shadows/shadowCastTextures";
import { ItemBehaviour } from "./ItemBehaviour";

/**
 * reflects light beams; sits at 45° to the orthogonal axes
 */
export class MirrorBehaviour extends ItemBehaviour {
  constructor() {
    super({
      snagsHelpfulMovement: true,
      shadowCastTexture: shadowFullBlock,
    });
  }

  override readonly collisionOrder = collisionOrderToggledOnTouch;

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "mirror">,
    aabb: Aabb,
  ): ItemState<"mirror", RoomId, RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      orientation: jsonItem.config.orientation,
      lastFlippedAtRoomTime: neverTime,
    };
  }

  /**
   * mirrors flip like switches do - anything colliding with a mirror rotates
   * it to its other diagonal orientation. The turn direction follows the
   * torque of the push: pressing off-centre spins the pane away from the
   * pushed end
   */
  override onTouch<RoomId extends string, RoomItemId extends string>(
    mirrorItem: ItemInPlay<"mirror", RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
    isMover: boolean,
  ): void {
    if (isMover) {
      super.onTouch(mirrorItem, e, isMover);
      return;
    }
    const { movingItem, movementVector, room } = e;
    const lastFlippedAt: number =
      mirrorItem.state.lastFlippedAtRoomTime ?? neverTime;

    const { roomTime } = room;

    mirrorItem.state.lastFlippedAtRoomTime = roomTime;

    if (lastFlippedAt + switchMinTimeBetweenToggleMs > roomTime) {
      // mirror was already being pushed against so skip it:
      return;
    }

    /*
     * the push's torque about the mirror's vertical axis: contact point is
     * the centre of the two items' xy overlap, the force is the toucher's
     * movement. Positive z-cross is a turn from +x towards +y, which reads
     * as clockwise on screen
     */
    const mirrorBox = mirrorItem.state.box;
    const moverBox = movingItem.state.box;
    const contactX =
      (Math.max(mirrorBox.x, moverBox.x) +
        Math.min(mirrorBox.x + mirrorBox.xd, moverBox.x + moverBox.xd)) /
      2;
    const contactY =
      (Math.max(mirrorBox.y, moverBox.y) +
        Math.min(mirrorBox.y + mirrorBox.yd, moverBox.y + moverBox.yd)) /
      2;
    const torqueZ =
      (contactX - (mirrorBox.x + mirrorBox.xd / 2)) * movementVector.y -
      (contactY - (mirrorBox.y + mirrorBox.yd / 2)) * movementVector.x;

    this.#rotate(
      mirrorItem,
      torqueZ < 0 ? "anticlockwise" : "clockwise",
      roomTime,
    );
  }

  /**
   * the entry's `rotates` turns the mirror that way every time its controller
   * changes setting. Given by the state for one setting instead, it only turns
   * the mirror when the controller changes to that setting
   */
  override onControlledByOtherItem<
    RoomId extends string,
    RoomItemId extends string,
  >(
    mirrorItem: ItemInPlay<"mirror", RoomId, RoomItemId>,
    modification: SwitchItemModification<"mirror", RoomId, RoomItemId>,
    isOn: boolean,
    room: RoomState<RoomId, RoomItemId>,
    visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
  ): void {
    super.onControlledByOtherItem(
      mirrorItem,
      modification,
      isOn,
      room,
      visited,
    );

    const maybeRotates =
      modification.rotates ?? modification[`${isOn}State`]?.rotates;
    if (maybeRotates !== undefined) {
      this.#rotate(mirrorItem, maybeRotates, room.roomTime);
    }
  }

  /**
   * turn the mirror 90°, to its other orientation
   */
  #rotate<RoomId extends string, RoomItemId extends string>(
    mirrorItem: ItemInPlay<"mirror", RoomId, RoomItemId>,
    rotates: "anticlockwise" | "clockwise",
    roomTime: number,
  ): void {
    mirrorItem.state.orientation = flippedMirrorOrientation(
      mirrorItem.state.orientation,
    );
    mirrorItem.state.rotates = rotates;
    mirrorItem.state.flippedAtRoomTime = roomTime;
  }
}
