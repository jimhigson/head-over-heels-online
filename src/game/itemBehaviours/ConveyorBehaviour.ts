import type { Simplify } from "type-fest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { FreeItem } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type {
  BaseItemState,
  ItemState,
} from "../../model/itemInPlay/ItemState";
import type {
  DisabledItemState,
  DisappearingItemState,
} from "../../model/itemInPlay/ItemStateMap";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import { omit } from "../../utils/pick";
import { unitVectors } from "../../utils/vectors/unitVectors";
import {
  type Aabb,
  dominantAxisXy,
  roundsToCardinalXy4,
  scaleXyz,
  type Xyz,
} from "../../utils/vectors/vectors";
import {
  collisionOrders,
  conveyorSpeedPixPerMs,
  moveSpeedPixPerMs,
} from "../physics/mechanicsConstants";
import {
  shadowFullBlock,
  shadowFullBlockFlipX,
} from "../render/shadows/shadowCastTextures";
import { DisabledStateMixin } from "./DisabledStateMixin";
import { DisappearingStateMixin } from "./DisappearingStateMixin";
import { ItemBehaviour } from "./ItemBehaviour";

export class ConveyorBehaviour extends DisappearingStateMixin(
  DisabledStateMixin(ItemBehaviour),
) {
  constructor() {
    super({
      isCuboidWarped: true,
    });
  }

  override readonly collisionOrder = collisionOrders.movementControl;

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "conveyor">,
    aabb: Aabb,
  ): ItemState<"conveyor", RoomId, RoomItemId> {
    // typescript can't infer the correct type of the mixed-in super.initialState
    type SuperInitialState = Simplify<
      BaseItemState<RoomItemId> & DisabledItemState & DisappearingItemState
    >;

    return {
      ...(super.initialState(jsonItem, aabb) as SuperInitialState),
      // conveyors copy their config into state (mutable by switches), with the
      // json direction name becoming a unit vector in-play. Disabled and
      // disappearing are already in the state, from their mixins:
      ...structuredClone(
        omit(jsonItem.config, "times", "disabled", "disappearing"),
      ),
      direction: unitVectors[jsonItem.config.direction],
    };
  }

  override movingFloorVelocity<
    RoomId extends string,
    RoomItemId extends string,
  >(
    conveyor: ItemTypeUnion<"conveyor", RoomId, RoomItemId>,
    stander: FreeItem<RoomId, RoomItemId>,
  ): undefined | Xyz {
    const {
      config: { speed: configSpeed },
      state: { direction, disabled },
    } = conveyor;

    if (disabled) {
      return undefined;
    }

    const speedMultiplier = configSpeed ?? 1;

    /**
     * conveyors magically move quicker when heels is fighting against them, so that all
     * characters can only just stay still when walking against them, regardless of how
     * fast the character walks. Only applies at the standard (1×) conveyor speed.
     */

    const heelsWalkingAgainst =
      speedMultiplier === 1 &&
      // Heels is fast, but can't walk against the rollers because reasons
      // - mostly because it gives some differential ability for room design
      // if Head can, and Heels has more original campaign rooms where the
      // dynamics are broken if they can. HoH is like Heels.
      (stander.type === "heels" || stander.type === "headOverHeels") &&
      stander.state.action === "moving" &&
      // heels' facing rounds to the exact opposite of the belt's direction:
      roundsToCardinalXy4(
        stander.state.facing.x,
        stander.state.facing.y,
        -direction.x,
        -direction.y,
      );

    const conveyorSpeed =
      heelsWalkingAgainst ?
        moveSpeedPixPerMs.heels
      : conveyorSpeedPixPerMs * speedMultiplier;

    return scaleXyz(direction, conveyorSpeed);
  }

  override shadowCastTexture<RoomId extends string, RoomItemId extends string>(
    conveyor: ItemTypeUnion<"conveyor", RoomId, RoomItemId>,
  ) {
    return dominantAxisXy(conveyor.config.direction) === "x" ?
        shadowFullBlockFlipX
      : shadowFullBlock;
  }
}
