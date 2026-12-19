import {
  itemBehaviourKey,
  type ItemInPlayType,
} from "../../../model/itemInPlay/ItemInPlay";
import type {
  FreeItem,
  FreeItemTypes,
  UnionOfAllItemInPlayTypes,
} from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { BaseItemState } from "../../../model/itemInPlay/ItemState";
import type { FreeItemState } from "../../../model/itemInPlay/ItemStateMap";
import type { JsonItemUnion } from "../../../model/json/JsonItem";
import type { RoomState } from "../../../model/RoomState";
import { stoodOnItem } from "../../../model/stoodOnItemsLookup";
import { type Aabb, originXyz } from "../../../utils/vectors/vectors";
import type { GameState } from "../../gameState/GameState";
import { defaultFreeItemState } from "../../gameState/loadRoom/itemDefaultState";
import type { MechanicResult } from "../../physics/MechanicResult";
import { terminalVelocityPixPerMs } from "../../physics/mechanicsConstants";
import { recordActedOnBy } from "../../physics/recordActedOnBy";
import { ItemBehaviour } from "../ItemBehaviour";
import { gravity } from "./gravity";

const resetMovingFloor = {
  movementType: "vel",
  vels: {
    movingFloor: originXyz,
  },
} satisfies MechanicResult<FreeItemTypes, string, string>;

const fallTerminalFallVelocity = terminalVelocityPixPerMs.fall;

/**
 * items that are free to move - by falling, being pushed, or being carried
 * along by whatever they stand on
 */
export class FreeItemBehaviour extends ItemBehaviour {
  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId>,
    aabb: Aabb,
  ): BaseItemState<RoomItemId> & FreeItemState<RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      ...defaultFreeItemState<RoomItemId>(),
    };
  }

  override isPushableBy<RoomId extends string, RoomItemId extends string>(
    _item: FreeItem<RoomId, RoomItemId>,
    _pusher: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _forceful: boolean,
  ): _item is FreeItem<RoomId, RoomItemId> {
    // by default, anything can push anything - override to special case this
    return true;
  }

  override terminalFallVelocity<
    RoomId extends string,
    RoomItemId extends string,
  >(_item: FreeItem<RoomId, RoomItemId>): number {
    return fallTerminalFallVelocity;
  }

  override mechanicResults<RoomId extends string, RoomItemId extends string>(
    item: FreeItem<RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    gameState: GameState<RoomId>,
    deltaMS: number,
    into: Array<MechanicResult<ItemInPlayType, RoomId, RoomItemId>>,
  ): void {
    into.push(
      gravity(item, room, gameState, deltaMS),
      this.#movingFloorMechanicResult(item, room),
    );
  }

  /**
   * carried along by what this item stands on, if that is a moving floor
   */
  #movingFloorMechanicResult<RoomId extends string, RoomItemId extends string>(
    item: FreeItem<RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
  ): MechanicResult<FreeItemTypes, RoomId, RoomItemId> {
    if (this.isPlayable(item) && item.state.teleporting !== null) {
      return resetMovingFloor;
    }

    const standingOn = stoodOnItem(item.state.standingOnItemId, room);

    if (standingOn === null) {
      return resetMovingFloor;
    }

    const movingFloorVelocity = standingOn[
      itemBehaviourKey
    ].movingFloorVelocity(standingOn, item);

    if (movingFloorVelocity === undefined) {
      return resetMovingFloor;
    }

    recordActedOnBy(standingOn.id, item, room, true, false);

    return {
      movementType: "vel",
      vels: {
        movingFloor: movingFloorVelocity,
      },
    };
  }
}
