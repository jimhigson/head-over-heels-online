import type { AllUnionFields } from "type-fest";

import type { TypeOrValue } from "../../../model/json/getTypeOrValue";
import type { LocomotiveItemType } from "../../../model/json/itemConfigEnumerableValuesTable";
import type { WakesOn } from "../../../model/json/utilityJsonConfigTypes";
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
  LocomotiveMixin,
} from "./LocomotiveBehaviour";

/**
 * what wakes the item from starting disabled, as named by its config's
 * `wakesOn` - undefined where nothing does
 */
export type WakesOnType = TypeOrValue<WakesOn> | undefined;

const enableResult = Object.freeze({
  movementType: "steady",
  stateDelta: { disabled: false, everEnabled: true },
} as const satisfies MechanicResult<LocomotiveItemType, string, string>);
const disableResult = Object.freeze({
  movementType: "steady",
  stateDelta: { disabled: true },
} as const satisfies MechanicResult<LocomotiveItemType, string, string>);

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

      const config: AllUnionFields<typeof locomotiveItem.config> =
        locomotiveItem.config;
      const {
        state: { box: itemBox },
      } = locomotiveItem;

      // this mixin is only for items configured to wake when the player is near:
      const wakeIfNearRadius =
        (typeof config.wakesOn === "object" ?
          config.wakesOn.radius
        : undefined) ?? defaultWakeIfNearRadiusBlocks;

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

// with nothing to wake it, `disabled` only sets the starting state, which
// switches can change in play:
const NotSelfEnablingMixin: LocomotiveMixin = (Base) => Base;

/**
 * the mixin giving the waking an item's config names
 */
export const activationMixinFor = (wakesOn: WakesOnType): LocomotiveMixin => {
  switch (wakesOn) {
    case undefined:
      return NotSelfEnablingMixin;
    case "player-near":
      return DisabledUntilPlayerNearMixin;
    case "stand":
      return DisabledUntilStandMixin;
    default:
      return wakesOn satisfies never;
  }
};
