import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import {
  itemBehaviourKey,
  type ItemInPlayType,
} from "../../model/itemInPlay/ItemInPlay";
import type { ItemState } from "../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { RoomState } from "../../model/RoomState";
import { veryClose } from "../../utils/epsilon";
import { omit } from "../../utils/pick";
import { unitVectors } from "../../utils/vectors/unitVectors";
import {
  type Aabb,
  dotProductXyz,
  originXyz,
  type Xyz,
} from "../../utils/vectors/vectors";
import type { GameState } from "../gameState/GameState";
import type { ItemTouchEvent } from "../physics/handleTouch/ItemTouchEvent";
import type { MechanicResult } from "../physics/MechanicResult";
import {
  blockSizePx,
  collisionOrders,
  liftMass,
  maxLiftAcc,
  maxLiftSpeed,
  tickOrders,
} from "../physics/mechanicsConstants";
import { mtvWriteInto } from "../physics/mtv";
import { shadowLift } from "../render/shadows/shadowCastTextures";
import { DisabledStateMixin } from "./DisabledStateMixin";
import { ItemBehaviour } from "./ItemBehaviour";

const blockHeight = blockSizePx.z;

const epsilonVelocity = 0.001;

// reused to avoid allocating on every touch:
const backingOffBuffer: Xyz = { x: 0, y: 0, z: 0 };

/** for when the lift isn't moving at all */
const liftStationary = {
  movementType: "vel",
  vels: { lift: originXyz },
} as const satisfies MechanicResult<"lift", string, string>;

/**
 * the fastest speed the lift can go and still stop at the end it is heading to,
 * capped at its cruising speed
 */
const targetSpeedFor = (
  z: number,
  lowestZ: number,
  highestZ: number,
  direction: Xyz,
): number => {
  const distanceToTarget = Math.max(
    0,
    direction.z > 0 ? highestZ - z : z - lowestZ,
  );
  return Math.max(
    epsilonVelocity,
    Math.min(maxLiftSpeed, Math.sqrt(2 * maxLiftAcc * distanceToTarget)),
  );
};

/**
 * eases towards the target speed. Below the target (eg, after recoil from a
 * jump), it recovers at the lift's acceleration; above it, it snaps down so
 * never overshoots the end. Never faster than the lift's top speed either way
 */
const easedVelocity = (
  targetSpeed: number,
  direction: Xyz,
  currentVelocity: number,
  deltaMS: number,
): number =>
  direction.z *
  Math.max(
    -maxLiftSpeed,
    Math.min(targetSpeed, currentVelocity * direction.z + maxLiftAcc * deltaMS),
  );

export class LiftBehaviour extends DisabledStateMixin(ItemBehaviour) {
  constructor() {
    super({
      shadowCastTexture: shadowLift,
      castsShadowWhileStoodOn: true,
    });
  }

  override readonly collisionOrder = collisionOrders.moveable;

  override readonly tickOrder = tickOrders.lift;

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "lift">,
    aabb: Aabb,
  ): ItemState<"lift", RoomId, RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      // config copied into state, so switches can change it at run-time:
      ...structuredClone(omit(jsonItem.config, "disabled")),
      direction: unitVectors[jsonItem.config.direction],
      vels: { lift: originXyz },
    };
  }

  override mass(): number {
    return liftMass;
  }

  override onTouch<RoomId extends string, RoomItemId extends string>(
    lift: ItemTypeUnion<"lift", RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
    isMover: boolean,
  ): void {
    if (isMover) {
      this.#stopIfBlocked(lift, e);
    }
    super.onTouch(lift, e, isMover);
  }

  /**
   * a lift moving into something solid that it can't push is stopped by it, so
   * loses its speed - eg, recoil from a jump pushing it into the floor
   */
  #stopIfBlocked<RoomId extends string, RoomItemId extends string>(
    lift: ItemTypeUnion<"lift", RoomId, RoomItemId>,
    { touchedItem }: ItemTouchEvent<RoomId, RoomItemId>,
  ): void {
    const touchedBehaviour = touchedItem[itemBehaviourKey];
    if (
      touchedBehaviour.isNonSolid(touchedItem, lift) ||
      touchedBehaviour.isPushableBy(touchedItem, lift, false)
    ) {
      return;
    }

    mtvWriteInto(lift.state.box, touchedItem.state.box, backingOffBuffer);
    // backing off from it goes against the lift's movement:
    if (dotProductXyz(backingOffBuffer, lift.state.vels.lift) < 0) {
      lift.state.vels.lift = originXyz;
    }
  }

  /**
   * moves up and down between its bottom and top, easing at each end. Disabled
   * lifts stay where they are
   */
  override mechanicResults<RoomId extends string, RoomItemId extends string>(
    {
      state: {
        direction,
        bottom,
        top,
        box: { z },
        vels,
        disabled,
      },
    }: ItemTypeUnion<"lift", RoomId, RoomItemId>,
    _room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
    deltaMS: number,
    into: Array<MechanicResult<ItemInPlayType, RoomId, RoomItemId>>,
  ): void {
    if (disabled) {
      into.push(liftStationary);
      return;
    }

    const lowestZ = bottom * blockHeight;
    const highestZ = top * blockHeight;

    if (lowestZ === highestZ && veryClose(z, lowestZ)) {
      // lift lowest can equal highest, for example if there is a button
      // or switch that sets the lift to 'no movement'
      into.push(liftStationary);
      return;
    }

    const targetSpeed = targetSpeedFor(z, lowestZ, highestZ, direction);
    const velocity = easedVelocity(
      targetSpeed,
      direction,
      vels.lift.z,
      deltaMS,
    );

    if (Number.isNaN(velocity)) {
      throw new Error("velocity is NaN");
    }

    const newDirection =
      z <= lowestZ ? unitVectors.up
      : z >= highestZ ? unitVectors.down
      : direction;

    into.push({
      movementType: "vel",
      vels: { lift: { x: 0, y: 0, z: velocity } },
      stateDelta: {
        direction: newDirection,
      },
    });
  }
}
