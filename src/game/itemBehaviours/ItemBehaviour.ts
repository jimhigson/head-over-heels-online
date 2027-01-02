import type { UnknownRecord } from "type-fest";

import type { ExportedSoundId } from "../../_generated/sfxdex/soundIds";
import {
  itemBehaviourKey,
  type ItemInPlayType,
} from "../../model/itemInPlay/ItemInPlay";
import type {
  FreeItem,
  PlayableItem,
  PositionlessItem,
  SlidingItem,
  UnionOfAllItemInPlayTypes,
} from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { BaseItemState } from "../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { SwitchItemModificationUnion } from "../../model/json/SwitchItemModificationUnion";
import type { Campaign, CharacterName } from "../../model/modelTypes";
import type { RoomState } from "../../model/RoomState";
import type { PlanetsLiberated } from "../../store/slices/gameInPlay/gameInPlaySlice";
import { emptyArray, emptyObject } from "../../utils/empty";
import { entries } from "../../utils/entries";
import { unitVectors } from "../../utils/vectors/unitVectors";
import {
  type Aabb,
  boxWithSize,
  type DirectionXyz8,
  isXyz,
  type Xy,
  type Xyz,
} from "../../utils/vectors/vectors";
import type { GameState } from "../gameState/GameState";
import { defaultBaseState } from "../gameState/loadRoom/itemDefaultState";
import { positionCentredInBlock } from "../gameState/loadRoom/positionCentredInBlock";
import type { ItemTouchEvent } from "../physics/handleTouch/ItemTouchEvent";
import type { MechanicResult } from "../physics/MechanicResult";
import {
  collisionOrderPlainSolid,
  defaultItemMass,
  tickOrderDefault,
} from "../physics/mechanicsConstants";
import type { ShadowCastSpriteOptions } from "../render/ShadowCastSpriteOptions";
import type { DrawOrderComparable } from "../render/sortZ/DrawOrderComparable";

/**
 * the constants a behaviour is made with - each sets the field, or the
 * result of the method, of the same name. All default to false/absent
 */
export type ItemBehaviourConstructorOptions = {
  //  ____________________________________________________
  //  physics: collision, movement and pushing
  //  ____________________________________________________
  /**
   * @see ItemBehaviour.isNonSolid
   */
  isNonSolid?: boolean;
  /**
   * @see ItemBehaviour.snagsHelpfulMovement
   */
  snagsHelpfulMovement?: boolean;
  /**
   * @see ItemBehaviour.collisionOrder
   */
  collisionOrder?: number;

  //  ____________________________________________________
  //  gameplay: what the item does to playables and other items
  //  ____________________________________________________
  /**
   * @see ItemBehaviour.isDeadly
   */
  isDeadly?: boolean;
  /**
   * @see ItemBehaviour.collisionDoesNotStopAutowalk
   */
  collisionDoesNotStopAutowalk?: boolean;
  /**
   * @see ItemBehaviour.isPortable
   */
  isPortable?: boolean;

  //  ____________________________________________________
  //  rendering: draw order, sprite placement and shadows
  //  ____________________________________________________
  /**
   * @see ItemBehaviour.fixedZIndex
   */
  fixedZIndex?: number;
  /**
   * @see ItemBehaviour.isExemptFromNearCornerOffset
   */
  isExemptFromNearCornerOffset?: boolean;
  /**
   * @see ItemBehaviour.isCuboidWarped
   */
  isCuboidWarped?: boolean;
  /**
   * @see ItemBehaviour.castsShadowWhileStoodOn
   */
  castsShadowWhileStoodOn?: boolean;
  /**
   * @see ItemBehaviour.shadowCastTexture
   */
  shadowCastTexture?: ShadowCastSpriteOptions;

  /**
   * @see ItemBehaviour.mass
   */
  mass?: number;
};

/**
 * The behaviour of one type of item - a "Type Object" shared by every item of
 * that type. See https://gameprogrammingpatterns.com/type-object.html and the
 * original pattern by Johnson and Woolf at
 * http://www.cs.ox.ac.uk/jeremy.gibbons/dpa/typeobject.pdf
 *
 * Behaviours are stateless: all state stays on the items, which are passed to
 * every method (like a Flyweight's extrinsic state - see
 * https://en.wikipedia.org/wiki/Flyweight_pattern). So behaviours are never
 * part of the game state, nor of saved games.
 *
 * Behaviours form a hierarchy (eg, free item → monster → cyberman), with each
 * subclass narrowing the item parameters to the item types it serves.
 */
export class ItemBehaviour {
  readonly #castsShadowWhileStoodOn: boolean;
  readonly #isCuboidWarped: boolean;
  readonly #isDeadly: boolean;
  readonly #isNonSolid: boolean;
  readonly #isPortable: boolean;
  readonly #mass: number;
  readonly #shadowCastTexture: ShadowCastSpriteOptions | undefined;

  constructor({
    snagsHelpfulMovement = false,
    collisionOrder = collisionOrderPlainSolid,
    collisionDoesNotStopAutowalk = false,
    fixedZIndex,
    isExemptFromNearCornerOffset = false,
    isNonSolid = false,
    isDeadly = false,
    isPortable = false,
    mass = defaultItemMass,
    isCuboidWarped = false,
    castsShadowWhileStoodOn = false,
    shadowCastTexture,
  }: ItemBehaviourConstructorOptions = {}) {
    this.#castsShadowWhileStoodOn = castsShadowWhileStoodOn;
    this.#isCuboidWarped = isCuboidWarped;
    this.#isDeadly = isDeadly;
    this.#isNonSolid = isNonSolid;
    this.#isPortable = isPortable;
    this.#mass = mass;
    this.#shadowCastTexture = shadowCastTexture;
    this.collisionDoesNotStopAutowalk = collisionDoesNotStopAutowalk;
    this.collisionOrder = collisionOrder;
    this.fixedZIndex = fixedZIndex;
    this.isExemptFromNearCornerOffset = isExemptFromNearCornerOffset;
    this.snagsHelpfulMovement = snagsHelpfulMovement;
  }

  // ---- creation ----

  /**
   * the state an item loaded from json starts play in
   */
  initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId>,
    /**
     * the item's collision dimensions, for its state box
     */
    aabb: Aabb,
  ): BaseItemState<RoomItemId> {
    return {
      ...defaultBaseState<RoomItemId>(),
      box: boxWithSize(positionCentredInBlock(jsonItem), aabb),
    };
  }

  // ---- capabilities ----

  /**
   * whether the item is a playable character - head, heels, or both joined
   */
  isPlayable<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): _item is PlayableItem<CharacterName, RoomId, RoomItemId> {
    return false;
  }

  /**
   * whether the item slides when pushed
   */
  isSliding<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): _item is SlidingItem<RoomId, RoomItemId> {
    return false;
  }

  /**
   * relative mass - how hard this item pushes, and is pushed by, others
   */
  mass<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): number {
    return this.#mass;
  }

  /**
   * items partially colliding don't slide past this item; this helps to interact with the
   * item instead. Eg, joysticks, switches, mirrors are interacted with by pushing them
   * so helping to walk around them would not be helpful
   */
  readonly snagsHelpfulMovement: boolean;

  /**
   * when an item hits several at once, the order it collides with them in -
   * lower is sooner. Less impactful items go first so that they 'protect'
   * against more impactful ones
   */
  readonly collisionOrder: number;

  /**
   * the order items are ticked in - lower is sooner. Eg, nothing can move a
   * lift, so lifts go first to push everything else before it moves
   */
  readonly tickOrder: number = tickOrderDefault;

  /**
   * whether a playable touching this item keeps autowalking. Touching nearly
   * anything ends an autowalk, so a playable can't get stuck autowalking into
   * an item it can't push. Only items a playable always touches while passing
   * through a doorway (floors, portals, door frames and legs) leave it running
   */
  readonly collisionDoesNotStopAutowalk: boolean;

  /**
   * extra height (px) when jumping off this item (eg springs)
   */
  readonly jumpBoostPx: number = 0;

  /**
   * whether light beams are solid to this item, so it won't walk into light
   */
  readonly isBlockedByLightBeam: boolean = false;

  /**
   * Whether the toucher (or anything, if none given) passes through this
   */
  isNonSolid<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _toucher?: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): boolean {
    return this.#isNonSolid;
  }

  isDeadly<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): boolean {
    return this.#isDeadly;
  }

  /**
   * whether Heels can carry this item
   */
  isPortable<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): boolean {
    return this.#isPortable;
  }

  /**
   * deadly from the top-side (ie spikes) even if not generally deadly
   */
  isDeadlyToStandOn<RoomId extends string, RoomItemId extends string>(
    item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): boolean {
    return this.isDeadly(item);
  }

  /**
   * whether the pusher can push this item
   */
  isPushableBy<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _pusher: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    /**
     * if true, some pushes are allowed. Ie, a player can push another player through
     * a door while backing-off-and re-entering the room to clear their area
     */
    _forceful: boolean,
  ): _item is FreeItem<RoomId, RoomItemId> {
    return false;
  }

  /**
   * whether a playable standing on this item can jump off it
   */
  isJumpOffable<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): boolean {
    return true;
  }

  /**
   * whether the item is currently disabled, so not doing what it does
   */
  isDisabled<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    /**
     * which planets have been liberated so far
     */
    _planetsLiberated: PlanetsLiberated,
  ): boolean {
    return false;
  }

  /**
   * whether another item touching this one makes it disappear
   */
  disappearing<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    /**
     * the item touching it
     */
    _toucher: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    /**
     * the movement that brought the two into touch - zero where they were
     * already in touch, eg one standing on the other
     */
    _movementVector: Xyz,
  ): boolean {
    return false;
  }

  /**
   * whether items standing on this are carried along with its horizontal movement
   */
  createsLatentMovementForStander<
    RoomId extends string,
    RoomItemId extends string,
  >(_item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>): boolean {
    return true;
  }

  /**
   * whether this item's position is irrelevant, so it takes no space in its
   * room and is not spatially indexed
   */
  isPositionless<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): _item is PositionlessItem<RoomId, RoomItemId> {
    return false;
  }

  /**
   * the velocity that this moves the stander at, or undefined if not
   * currently a moving floor (so it isn't acting on the stander at all)
   */
  movingFloorVelocity<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _stander: FreeItem<RoomId, RoomItemId>,
  ): undefined | Xyz {
    return undefined;
  }

  /**
   * the fastest (in px/ms) that this item can fall
   */
  terminalFallVelocity<RoomId extends string, RoomItemId extends string>(
    _item: FreeItem<RoomId, RoomItemId>,
  ): number {
    return 0;
  }

  // ---- ticking ----

  /**
   * this item's mechanics for one tick, pushed onto `into` - all are gathered
   * before any apply. Overrides push their own after calling super
   */
  mechanicResults<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
    _deltaMS: number,
    /**
     * The array this mechanicsResults call should push its mechanic results into,
     * like a 'return value'.
     * The same array is reused between ticks, so it is not allowed to keep a reference
     * to it
     */
    _into: Array<MechanicResult<ItemInPlayType, RoomId, RoomItemId>>,
  ): void {}

  /**
   * ticks standing on another item, before mechanics run
   */
  tickStandingOnBeforeMechanics<
    RoomId extends string,
    RoomItemId extends string,
  >(
    item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    standingOn: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    gameState: GameState<RoomId>,
    _deltaMS: number,
  ): void {
    // something deadly standing on another item:
    if (this.isDeadly(item)) {
      standingOn[itemBehaviourKey].onDeadlyContact(standingOn, room, gameState);
    }
  }

  /**
   * this item came into contact with something deadly
   */
  onDeadlyContact<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
  ): void {}

  /**
   * ticks standing on another item, after mechanics run
   */
  tickStandingOn<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _standingOn: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
    _deltaMS: number,
  ): void {}

  /**
   * effects of ticking, once this item's mechanics' results are applied
   */
  afterMechanicsApplied<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _room: RoomState<RoomId, RoomItemId>,
    _deltaMS: number,
  ): void {}

  /**
   * a switch, button or timer that controls this item has changed setting, so
   * change the item as its `controls` entry says.
   *
   * Here, this gives the state the entry has for that setting. Subclasses and
   * mixins apply the entry's shorthands for what they add to the item
   */
  onControlledByOtherItem<RoomId extends string, RoomItemId extends string>(
    item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    /**
     * an entry that targets items of this item's type
     */
    modification: SwitchItemModificationUnion<RoomId, RoomItemId>,
    /**
     * whether the controller is turning on
     */
    isOn: boolean,
    room: RoomState<RoomId, RoomItemId>,
    /**
     * the chain of items already changed, to avoid infinite loops
     */
    _visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
  ): void {
    item.state.switchedAtRoomTime = room.roomTime;
    item.state.controllerTurnedOn = isOn;

    const state: UnknownRecord = item.state;
    const settingState: UnknownRecord =
      modification[`${isOn}State`] ?? emptyObject;
    for (const [field, settingValue] of entries(settingState)) {
      // json names the directions of the fields the state holds as vectors:
      state[field] =
        isXyz(state[field]) ?
          unitVectors[settingValue as DirectionXyz8]
        : settingValue;
    }
  }

  /**
   * the room holding this item has just been loaded, before any ticks
   */
  onRoomLoaded<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _room: RoomState<RoomId, RoomItemId>,
  ): void {}

  /**
   * this item has just been enabled, by itself or by a modifier
   */
  onEnabled<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _room: Pick<RoomState<RoomId, RoomItemId>, "items">,
  ): void {}

  // ---- touching ----

  /**
   * this item moved into another (isMover), or another moved into it. Only the
   * mover's is called: it passes the touch on to the touched item, so overrides
   * choose whether to react before or after the touched item does
   */
  onTouch<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
    isMover: boolean,
  ): void {
    if (isMover) {
      e.touchedItem[itemBehaviourKey].onTouch(e.touchedItem, e, false);
    }
  }

  // ---- rendering ----

  /**
   * if defined, the z-index for every item of this type will not be based on
   * topological sort of the items in the room
   */
  readonly fixedZIndex: number | undefined;

  /**
   * {@link fixedZIndex}, unless this item does not render at this camera angle.
   * Items are given as the draw-order sort sees them
   */
  fixedZIndexAtAngle(
    _item: DrawOrderComparable,
    _cameraAngle: Xy,
  ): number | undefined {
    return this.fixedZIndex;
  }

  /**
   * whether this item's graphics skip the near-corner offset - for items whose
   * footprint sprite is not anchored at the camera-nearest corner
   */
  readonly isExemptFromNearCornerOffset: boolean;

  /**
   * whether this item is drawn as a solid box, whose faces are warped as a
   * cuboid mesh during a camera-rotation transition (rather than rigidly
   * sliding a flat sprite). Only for items with a box-shaped silhouette that
   * reads correctly as three projected faces
   */
  isCuboidWarped<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): boolean {
    return this.#isCuboidWarped;
  }

  /**
   * sounds that must be loaded before the room holding this item is shown
   */
  soundsRequired<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): readonly ExportedSoundId[] {
    return emptyArray;
  }

  /**
   * sounds to start loading, without waiting for them, when the room holding
   * this item is entered - so they are likely ready before the item needs them
   */
  soundsToPreload<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    /** the campaign being played, for items whose sounds depend on other rooms */
    _campaign: Campaign<RoomId>,
  ): readonly ExportedSoundId[] {
    return emptyArray;
  }

  /** the shadow this item casts on other items */
  shadowCastTexture<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _cameraAngle: Xy,
  ): ShadowCastSpriteOptions | undefined {
    return this.#shadowCastTexture;
  }

  /**
   * if true, an item whose footprint is entirely within this one's is darkened wholesale
   * (a tint over its whole appearance) rather than receiving a shaped cast shadow.
   * Cheaper than the mask + shadow-sprite path. Colourised mode only.
   */
  castsWholeShadows<RoomId extends string, RoomItemId extends string>(
    item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    cameraAngle: Xy,
  ): boolean {
    // solid full-block casters darken whatever falls entirely beneath them:
    return (
      this.shadowCastTexture(item, cameraAngle)?.textureId ===
      "shadow.fullBlock"
    );
  }

  /**
   * if true casts shadow while stood on. Most items can skip casting a shadow in this case, since
   * they will completely cover up and hide their own shadow - true is for items that let a little
   * bit of the floor below them be seen while they are standing on it
   */
  castsShadowWhileStoodOn<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _cameraAngle: Xy,
  ): boolean {
    return this.#castsShadowWhileStoodOn;
  }

  /** items this item will cast no shadows on */
  noShadowCastOn<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    _cameraAngle: Xy,
  ): Array<ItemInPlayType> | undefined {
    return undefined;
  }

  /**
   * Where this item's shadow mask is considered to be relative to its origin.
   *
   * For shadow masks (this item being cast on), the full xyz is considered to move the shadow mask
   *
   * For this item as the caster, the xy part is used but not the z, since the item's z doesn't matter
   * for where the shadow is cast on another item
   *
   * Eg, door legs can be any height, and need to move their shadow
   * masks to their top-side, so they should have a z-value
   */
  shadowOffset<RoomId extends string, RoomItemId extends string>(
    _item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  ): Partial<Xyz> | undefined {
    return undefined;
  }
}
