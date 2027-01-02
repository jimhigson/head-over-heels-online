import type { AllUnionFields, Constructor, Simplify } from "type-fest";

import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import {
  itemBehaviourKey,
  type ItemInPlayType,
} from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { BaseItemState } from "../../../model/itemInPlay/ItemState";
import type {
  DisabledItemState,
  FreeItemState,
  LocomotiveItemState,
} from "../../../model/itemInPlay/ItemStateMap";
import type { LocomotiveItemType } from "../../../model/json/itemConfigEnumerableValuesTable";
import type { JsonItemUnion } from "../../../model/json/JsonItem";
import type { SwitchItemModification } from "../../../model/json/SwitchItemModificationUnion";
import type { RoomState } from "../../../model/RoomState";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { type Aabb, originXyz, scaleXyz } from "../../../utils/vectors/vectors";
import type { GameState } from "../../gameState/GameState";
import { defaultFreeItemStateVels } from "../../gameState/loadRoom/itemDefaultState";
import type { ItemTouchEvent } from "../../physics/handleTouch/ItemTouchEvent";
import {
  type MechanicResult,
  unitMechanicalResult,
} from "../../physics/MechanicResult";
import { getBehaviourForLocomotiveItem } from "../attachBehaviourToItem";
import { DisabledMixin } from "../DisabledMixin";
import { FreeItemBehaviour } from "../freeItem/FreeItemBehaviour";

/**
 * an item that moves itself, in the pattern of its state's `locomotion`
 */
export type LocomotiveItem<
  RoomId extends string,
  RoomItemId extends string,
> = ItemTypeUnion<LocomotiveItemType, RoomId, RoomItemId>;

export const notWalking = Object.freeze({
  movementType: "vel",
  vels: { walking: originXyz },
} as const satisfies MechanicResult<LocomotiveItemType, string, string>);

/**
 * a locomotive behaviour class that a mixin can extend. TypeScript requires a
 * mixin's base constructor to take only `...any[]`
 */
export type LocomotiveBehaviourClass = Constructor<LocomotiveBehaviour>;

/**
 * a mixin giving a locomotive behaviour one part of what it does
 */
export type LocomotiveMixin = <B extends LocomotiveBehaviourClass>(
  Base: B,
) => B;

/**
 * free items that move themselves, once enabled. How they move (their
 * locomotion) and what enables them are given by mixins, chosen by their
 * state's `locomotion` and their config's `disabled`
 */
export class LocomotiveBehaviour extends DisabledMixin(FreeItemBehaviour) {
  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, LocomotiveItemType>,
    aabb: Aabb,
  ): BaseItemState<RoomItemId> &
    FreeItemState<RoomItemId> &
    LocomotiveItemState<LocomotiveItemType> {
    const { config } = jsonItem;

    // typescript can't infer the correct type of the mixed-in super.initialState
    type SuperInitialState = Simplify<
      BaseItemState<RoomItemId> & FreeItemState<RoomItemId> & DisabledItemState
    >;

    return {
      ...(super.initialState(jsonItem, aabb) as SuperInitialState),
      // walks under its own power:
      vels: { ...defaultFreeItemStateVels(), walking: originXyz },
      everEnabled: !config.disabled,
      timeOfLastDirectionChange: Number.NEGATIVE_INFINITY,
      durationOfTouch: 0,
      direction:
        "direction" in config ?
          unitVectors[config.direction]
        : unitVectors.towards,
      locomotion: config.locomotion,
    };
  }

  override mechanicResults<RoomId extends string, RoomItemId extends string>(
    locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    gameState: GameState<RoomId>,
    deltaMS: number,
    into: Array<MechanicResult<ItemInPlayType, RoomId, RoomItemId>>,
  ): void {
    super.mechanicResults(locomotiveItem, room, gameState, deltaMS, into);

    const activationMechanicResult = this.activate(
      locomotiveItem,
      room,
      gameState,
      deltaMS,
    );

    if (activationMechanicResult.stateDelta?.disabled === false) {
      this.onEnabled(locomotiveItem, room);
    }

    into.push(
      activationMechanicResult,
      this.isHeldStill(locomotiveItem) ? notWalking : (
        this.locomote(locomotiveItem, room, gameState, deltaMS)
      ),
    );
  }

  /**
   * whether the item stands still this tick, rather than moving under its
   * locomotion.
   *
   * Trivial for this class, but subclasses can override it to implement additional
   * rules for holding the item still
   */
  protected isHeldStill<RoomId extends string, RoomItemId extends string>(
    locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
  ): boolean {
    return locomotiveItem.state.disabled;
  }

  override onTouch<RoomId extends string, RoomItemId extends string>(
    locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
    isMover: boolean,
  ): void {
    if (!isMover) {
      super.onTouch(locomotiveItem, e, isMover);
      return;
    }

    const { touchedItem } = e;
    // playables and sliding items react to this before it turns or stops:
    const touchedBehaviour = touchedItem[itemBehaviourKey];
    if (
      touchedBehaviour.isPlayable(touchedItem) ||
      touchedBehaviour.isSliding(touchedItem)
    ) {
      super.onTouch(locomotiveItem, e, isMover);
      this.#touching(locomotiveItem, e);
    } else {
      this.#touching(locomotiveItem, e);
      super.onTouch(locomotiveItem, e, isMover);
    }
  }

  /**
   * the entry's `direction` is the way the item faces while its controller is
   * on; it faces the opposite way while the controller is off. `opposite` turns
   * the item round every time the controller changes setting
   */
  override onControlledByOtherItem<
    RoomId extends string,
    RoomItemId extends string,
  >(
    locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
    modification: SwitchItemModification<
      LocomotiveItemType,
      RoomId,
      RoomItemId
    >,
    isOn: boolean,
    room: RoomState<RoomId, RoomItemId>,
    visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
  ): void {
    super.onControlledByOtherItem(
      locomotiveItem,
      modification,
      isOn,
      room,
      visited,
    );

    const { state } = locomotiveItem;
    // only some locomotive types can be turned by a controller:
    const { direction, opposite }: AllUnionFields<typeof modification> =
      modification;
    if (direction !== undefined) {
      state.direction =
        isOn ? unitVectors[direction] : scaleXyz(unitVectors[direction], -1);
    }
    if (opposite !== undefined) {
      state.direction = scaleXyz(state.direction, -1);
    }

    if (!state.disabled) {
      state.everEnabled = true;
    }

    this.matchBehaviourToLocomotion(locomotiveItem);
  }

  /**
   * give the item the behaviour with the mixin of the locomotion its state now
   * has
   */
  protected matchBehaviourToLocomotion<
    RoomId extends string,
    RoomItemId extends string,
  >(locomotiveItem: LocomotiveItem<RoomId, RoomItemId>): void {
    locomotiveItem[itemBehaviourKey] =
      getBehaviourForLocomotiveItem(locomotiveItem);
  }

  /**
   * whether this tick enables or disables the item. Changes nothing: an
   * activation mixin gives the item what enables it
   */
  protected activate<RoomId extends string, RoomItemId extends string>(
    _locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
    _room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
    _deltaMS: number,
  ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
    return unitMechanicalResult;
  }

  /**
   * this tick's movement, while enabled. Stands still: a locomotion mixin
   * gives the item its way of moving
   */
  protected locomote<RoomId extends string, RoomItemId extends string>(
    _locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
    _room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
    _deltaMS: number,
  ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
    return notWalking;
  }

  /**
   * reacts to having moved into something solid
   */
  protected touchedWhileLocomoting<
    RoomId extends string,
    RoomItemId extends string,
  >(
    _locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
    _e: ItemTouchEvent<RoomId, RoomItemId>,
  ): void {}

  #touching<RoomId extends string, RoomItemId extends string>(
    locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
  ): void {
    const { touchedItem } = e;

    //eg, monsters shouldn't change direction on touching a stopAutowalk item:
    if (touchedItem[itemBehaviourKey].isNonSolid(touchedItem, locomotiveItem)) {
      return;
    }

    this.touchedWhileLocomoting(locomotiveItem, e);
  }
}
