import type { TypeOrValue } from "../../../model/json/getTypeOrValue";
import type { RoomState } from "../../../model/RoomState";
import { isStoodOnByPlayable } from "../../../model/stoodOnItemsLookup";
import { squareDistanceXyBetweenBoxCentres } from "../../../utils/vectors/vectors";
import type { GameState } from "../../gameState/GameState";
import {
  type MechanicResult,
  unitMechanicalResult,
} from "../../physics/MechanicResult";
import {
  blockSizePx,
  defaultWakeIfNearRadiusBlocks,
} from "../../physics/mechanicsConstants";
import { findClosestPlayable } from "./findClosestPlayable";
import type {
  LocomotiveBehaviourClass,
  LocomotiveItem,
  LocomotiveItemType,
  LocomotiveMixin,
} from "./LocomotiveBehaviour";

/**
 * if the item starts disabled, and what enables it, as named by its config's
 * `disabled`
 */
export type Disabled = TypeOrValue<
  NonNullable<LocomotiveItem<string, string>["config"]["disabled"]>
>;

const enableResult = Object.freeze({
  movementType: "steady",
  stateDelta: { disabled: false, everEnabled: true },
} as const satisfies MechanicResult<
  "monster",
  string,
  string
> satisfies MechanicResult<"movingPlatform", string, string>);
const disableResult = Object.freeze({
  movementType: "steady",
  stateDelta: { disabled: true },
} as const satisfies MechanicResult<
  "monster",
  string,
  string
> satisfies MechanicResult<"movingPlatform", string, string>);

const DisabledUntilPlayerNearMixin = <B extends LocomotiveBehaviourClass>(
  Base: B,
) =>
  class DisabledUntilPlayerNear extends Base {
    protected override activate<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      _deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      if (!locomotiveItem.state.disabled) {
        // this is sticky - once it is enabled, it doesn't disable when the
        // player is no longer near
        return unitMechanicalResult;
      }
      if (locomotiveItem.state.everEnabled) {
        // this is one-time only - once the monster is enabled,
        // the ability to become enabled again by the player being near is lost,
        // only a switch etc can re-enable it:
        return unitMechanicalResult;
      }

      const closestPlayable = findClosestPlayable(
        locomotiveItem.state.box,
        room,
      );

      if (closestPlayable === undefined) {
        return unitMechanicalResult;
      }

      const {
        config: { disabled },
        state: { box: itemBox },
      } = locomotiveItem;

      // this mixin is only for items configured disabled until the player is near:
      const wakeIfNearRadius =
        typeof disabled === "object" ?
          disabled.wakeIfNearRadius
        : defaultWakeIfNearRadiusBlocks;

      // near = the player's centre is inside an axis-aligned square around
      // the item's centre, reaching out wakeIfNearRadius blocks:
      const isNear =
        squareDistanceXyBetweenBoxCentres(itemBox, closestPlayable.state.box) <=
        blockSizePx.x * wakeIfNearRadius;

      return isNear ? enableResult : disableResult;
    }
  };

const DisabledUntilStandMixin = <B extends LocomotiveBehaviourClass>(Base: B) =>
  class DisabledUntilStand extends Base {
    protected override activate<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      _deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      if (!locomotiveItem.state.disabled) {
        // once it is enabled, it stays enabled:
        return unitMechanicalResult;
      }

      return isStoodOnByPlayable(locomotiveItem.state.stoodOnBy, room) ?
          enableResult
        : unitMechanicalResult;
    }
  };

// true and false only set the starting state, which switches can change in play:
const NotSelfEnablingMixin: LocomotiveMixin = (Base) => Base;

/**
 * the mixins that give each way of enabling an item that starts disabled
 */
const disabledUntilMixins: {
  [D in Exclude<Disabled, boolean>]: LocomotiveMixin;
} = {
  "until-player-near": DisabledUntilPlayerNearMixin,
  "until-stand": DisabledUntilStandMixin,
};

/**
 * the mixin giving the enabling an item's config names
 */
export const activationMixinFor = (disabled: Disabled): LocomotiveMixin =>
  typeof disabled === "boolean" ? NotSelfEnablingMixin : (
    disabledUntilMixins[disabled]
  );
