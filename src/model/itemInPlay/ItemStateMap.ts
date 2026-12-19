import type {
  EmptyObject,
  Merge,
  OverrideProperties,
  SetProperty,
  SetRequired,
  Simplify,
} from "type-fest";

import type { SceneryName } from "../../sprites/planets";
import type { Xy, Xyz } from "../../utils/vectors/vectors";
import type { Disappear } from "../Disappear";
import type {
  ItemConfigFromEnumerableValues,
  ItemTypeWithConfigField,
  LocomotiveItemType,
} from "../json/itemConfigEnumerableValuesTable";
import type { ItemConfigMap } from "../json/ItemConfigMap";
import type { MonsterItemType } from "../json/MonsterItemType";
import type { MirrorOrientation } from "../MirrorOrientation";
import type { ItemInPlayConfig } from "./ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "./ItemInPlayNarrowedUnions";
import type { TimedRelationWithOtherItem } from "./TimedRelationWithOtherItem";

/**
 * how a light beam segment ends:
 *  - "terminus": hits something solid, where its energy dissipates with a glow
 *  - "reflect-left"/"reflect-right": bends at a mirror, turning to the given
 *    side relative to its direction of travel
 *  - "none": runs off an open room edge, ending without any end-cap rendering
 */
export type LightBeamEnd =
  "none" | "reflect-left" | "reflect-right" | "terminus";

export type PlayableActionState =
  | "falling"
  | "idle"
  | "jumping"
  | "moving"
  /** death animation is playing - character will have had expired set  */
  | "death";

type PlayableTeleportingState = {
  phase: "in" | "out";
  startRoomTime: number;
  otherRoom: string;
};

export type LatentMovementFrame<RoomItemId extends string> = {
  /** the time that the movement is scheduled to start happening */
  startAtRoomTime: number;
  /** the time that the movement is scheduled to stop happening */
  endAtRoomTime: number;
  /** the velocity to move at between the start and end times, in pixels per ms */
  velocity: Xyz;
  // the id of the item was standing on at the time the latent movement was assigned.
  // ie, the item that is moving below this item with the latent movement
  fromStandingOn: RoomItemId;
};

export type FreeItemState<RoomItemId extends string> = {
  /**
   * id of the single item we are considered to be standing on, or null if not standing on anything
   */
  standingOnItemId: null | RoomItemId;

  /** movement that is queued up to happen soon - this is because it was stood on an item that moved */
  latentMovement: Array<LatentMovementFrame<RoomItemId>>;

  /**
   * the vertical speed (px/ms) this was last carried at by the item it stands
   * on, and when - so it can keep that speed on leaving
   */
  liftVel: { z: number; atRoomTime: number };

  vels: {
    /** vertical velocity - needed for parabolic jumping and falling */
    gravity: Xyz;
    /** eg, for conveyors - maybe for other kinds of moving floors in future */
    movingFloor: Xyz;
  };

  /** when this item last collided into something, and who did we collide into */
  collidedWith: TimedRelationWithOtherItem<RoomItemId>;

  /**
   * the item we were standing on before the current one. Can be used to test if the item we
   * just stepped off offers jumping grace (a few more frames to make the jump)
   */
  previousStandingOnItemId: null | RoomItemId;

  /**
   * if not standing on anything, the gameTime when the standing on ended
   * (not room time, since this is on the playable and they can transfer between rooms)
   */
  standingOnUntilRoomTime: number;

  /**
   * the joysticks pushed this tick that control this item - really for charles
   * bots in the original game, but technically any free item can be controlled.
   * The first joystick pushed in a tick decides the axis the item moves along, at
   * its own speed. Later pushes along that axis add up, so an opposite one cancels
   * it out, and pushes across it are ignored
   */
  joystickVotes: {
    /**
     * the tick these votes were cast in - votes from an earlier tick no longer count
     */
    atRoomTime: number;
    /**
     * the sum of the unit directions voted for, along the first one's axis
     */
    total: Xy;
  };
};

type SlidingItemState<RoomItemId extends string> = SetProperty<
  FreeItemState<RoomItemId>,
  "vels.sliding",
  Xyz
>;

export type PlayableState<RoomItemId extends string> = SetProperty<
  FreeItemState<RoomItemId>,
  // allows the walking mechanic to keep track of its own velocities
  "vels.walking",
  Xyz
> & {
  /**
   * z will always be zero, but is included to make easier to translate into 3-space velocities later
   */
  facing: Xyz;
  action: PlayableActionState;

  // Number of pixels the player will walk forward regardless of input. This
  // puts players properly inside a room when they enter via a door
  autoWalk: boolean;

  /**
   * The direction visually facing - used for turning around animation
   */
  visualFacingVector: Xyz;

  /**
   * how many pixels have we walked since we were last not walking? Ie, in this run of
   * walking?
   *
   * Used to impose a minimum walk distance of a pixel
   */
  walkDistance: number;

  /**
   * what direction were we facing just before we started walking?
   * Used to decide if a small walk was in the direction already facing, in which case the min
   * of 1px movement is applied.
   *
   * TODO: check this is so, with integration test - seems Head at least can walk 0px
   */
  walkStartFacing: Xyz;

  /**
   * The time we last stopped walking. Used to keep momentum after very short periods of not walking
   * between inputs
   *
   * Added Dec '25; optional so as to not break saves from previous versions that don't have it
   */
  stoppedWalkingAtGameTime?: number;
  /**
   * The time we last stopped walking. Used to keep momentum after very short periods of not walking
   * between inputs
   *
   * Added Dec '25; optional so as to not break saves from previous versions that don't have it
   */
  stoppedWalkingSpeed?: number;

  /**
   * used to distinguish (for heels) when in the air: did we jump (mandatory forward motion) or did
   * we fall (vertical falling, no forward motion)
   */
  jumped: boolean;

  /** used for the jump grace period */
  jumpStartZ: number;

  teleporting: null | PlayableTeleportingState;

  /**
   * firing/picking up was last tried to be used at this time (and failed)
   * set to the leading edge of when the input was made (not continually
   * re-written during holding of an action button/key)
   */
  abilityFailedToUseAtGameTime?: number;
};

// we can't rely on Number.POSITIVE_INFINITY in the state because it's not JSON serializable
export type PokeableNumber = "infinite" | number;

export const addPokeableNumbers = (
  a: PokeableNumber,
  b: PokeableNumber,
): PokeableNumber =>
  a === "infinite" || b === "infinite" ? "infinite" : a + b;

export const pokeableToNumber = (a: PokeableNumber): number =>
  // it is ok to use POSITIVE_INFINITY anywhere where it doesn't get serialised
  a === "infinite" ? Number.POSITIVE_INFINITY : a;

type CommonAbilities = {
  lives: PokeableNumber;
  /** time specific to this character - how must time has the character experienced? Ie,
   * long have they been in the currently playing room
   * during this game? - this is used to know the time remaining on a shield, and other timing-based
   * code that applies to a player and is sticky when they're not selected
   */
  gameTime: number;
  /**
   * the time a shield was collected at, or null if no shield. The hud should show
   * seconds remaining based off of this value
   */
  shieldCollectedAt: number;

  /** when we switched to this character. Used to show their highlight outline */
  switchedToAt: number;

  /**
   * the character's gameTime of their last death. This is used to make the character invulnerable
   * for a short time after they die
   */
  lastDiedAt: number;
};

export type HeadAbilities = CommonAbilities & {
  hasHooter: boolean;
  doughnuts: PokeableNumber;

  /**
   * how far have we walked ever, total in this game?
   * Head tracks this so we know when the fast steps power-up runs out
   */
  gameWalkDistance: number;
  /** how far (what gameWalkDistance) we'd walked when we got the fast steps? */
  fastStepsStartedAtDistance: number;
};

export type HeelsAbilities<
  RoomId extends string,
  RoomItemId extends string,
> = CommonAbilities & {
  hasBag: boolean;
  /** how many big jumps we can do (from picking up a bunny) */
  bigJumps: number;
  carrying: null | UnionOfAllItemInPlayTypes<RoomId, RoomItemId>;
  /**
   * the id of the item Heels would pick up next, drawn highlighted in the room
   */
  wouldPickUpNextItemId: null | RoomItemId;
};

/**
 * how an item of type T moves itself: one of the locomotions its config lists
 */
type LocomotionState<T extends LocomotiveItemType> =
  ItemConfigFromEnumerableValues<T> extends { locomotion: infer Listed } ?
    Listed
  : never;

type ItemWithMovementState<T extends LocomotiveItemType> = {
  /**
   * how the item moves itself. Starts as its config's, and controllers can
   * change it
   */
  locomotion: LocomotionState<T>;
  /**
   * enemies turn around when they hit things but they have to be touching
   * for a certain amount of time before they do, so they can push items more
   * than a miniscule amount in a single frame
   */
  durationOfTouch: number;

  /**
   * some enemies need to be protected from changing direction too often
   * so track when they last changed. This looks bad at 60fps if they start to
   * change every frame.
   */
  timeOfLastDirectionChange: number;
  facing: Xyz; // used for moving platforms
  /**
   * disabled in state is a simple boolean, not the multiple-options from the json config
   * that describes when the item is on or off
   */
  disabled: boolean;
  /**
   * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
   * have this flag as false so long as they are charging
   */
  everEnabled: boolean;
  vels: {
    // for movable blocks that function as movable platforms, these are treated as 'walking':
    walking: Xyz;
  };
};

type MonsterState<
  T extends MonsterItemType,
  RoomItemId extends string,
> = FreeItemState<RoomItemId> &
  ItemWithMovementState<T> & {
    busyLickingDoughnutsOffFace: boolean;
  };

export type HeadState<RoomItemId extends string> = PlayableState<RoomItemId> &
  HeadAbilities;

export type HeelsState<
  RoomItemId extends string,
  RoomId extends string = string,
> = PlayableState<RoomItemId> &
  HeelsAbilities<RoomId, RoomItemId> & {
    /**
     * true if heels is jumping, and the jump was a big jump using a power-up. This can be used to
     * decide to show the particle effect or not
     */
    isBigJump: boolean;
  };

export type HeadOverHeelsState<
  RoomItemId extends string,
  RoomId extends string = string,
> = PlayableState<RoomItemId> & {
  head: HeadAbilities;
  heels: HeelsAbilities<RoomId, RoomItemId>;
};

export type LiftState<
  RoomId extends string,
  RoomItemId extends string,
> = Simplify<
  {
    vels: {
      lift: Xyz;
    };
  } & SetRequired<
    OverrideProperties<
      ItemConfigMap<RoomId, RoomItemId, SceneryName>["lift"],
      {
        /**
         * the way the lift is going, as a unit vector straight up or down
         * (not a DirectionZ string like in the config)
         */
        direction: Xyz;
      }
    >,
    // optional in the config, but always set in the state:
    "disabled"
  >
>;

// copying the config into the state means that these settings are mutable at run-time. eg, by switches
type TeleporterState<
  RoomId extends string,
  RoomItemId extends string,
> = SetRequired<
  Omit<ItemConfigMap<RoomId, RoomItemId, SceneryName>["teleporter"], "times">,
  "disabled"
>;

/**
 * the disappearing state of an item type whose config lists what it can
 * disappear on: one of those, or null for not disappearing. Null, not
 * undefined, so switches can set it to not disappearing
 */
type ListedDisappearingState<
  T extends ItemTypeWithConfigField<"disappearing">,
> =
  ItemConfigFromEnumerableValues<T> extends { disappearing?: infer Listed } ?
    NonNullable<Listed> | null
  : never;

export type ItemStateMap<RoomId extends string, RoomItemId extends string> = {
  head: HeadState<RoomItemId>;
  block: { disappearing: ListedDisappearingState<"block"> };
  barrier: { disappearing: ListedDisappearingState<"barrier"> };
  heels: HeelsState<RoomItemId, RoomId>;
  headOverHeels: HeadOverHeelsState<RoomItemId, RoomId>;
  spring: FreeItemState<RoomItemId>;
  portableBlock: FreeItemState<RoomItemId>;
  sceneryPlayer: FreeItemState<RoomItemId> & {
    /** the direction drawn facing - scenery players never turn */
    visualFacingVector: Xyz;
  };
  emitter: Simplify<
    {
      lastEmittedAtRoomTime: number;
      quantityEmitted: number;
      playerInsideAtRoomTime?: number;
    } & SetRequired<
      Omit<
        // copying the config into the state means that these settings are mutable at play-time. eg, by switches
        ItemConfigMap<RoomId, RoomItemId, SceneryName>["emitter"],
        "offset" | "sound" | "times" | "whenPlayerInside"
      >,
      // optional in the config, but always set in the state:
      "disabled"
    >
  >;

  joystick: {
    // the direction the joystick was pushed most recently, as a cardinal unit
    // vector:
    lastPushDirection: undefined | Xyz;
  } & SetRequired<
    ItemConfigMap<RoomId, RoomItemId, SceneryName>["joystick"], // copying the config into the state means that these settings are mutable at run-time. eg, changing what the joystick controls using switches
    // optional in the config, but always set in the state:
    "disabled"
  >;
  teleporter: TeleporterState<RoomId, RoomItemId>;
  portableTeleporter: FreeItemState<RoomItemId> &
    TeleporterState<RoomId, RoomItemId>;

  deadlyBlock: {
    disabled: boolean;
  };
  pushableBlock: FreeItemState<RoomItemId>;
  movingPlatform: FreeItemState<RoomItemId> &
    ItemWithMovementState<"movingPlatform">;
  moveableDeadly: FreeItemState<RoomItemId>;
  sceneryCrown: FreeItemState<RoomItemId>;
  slidingDeadly: SlidingItemState<RoomItemId>;
  slidingBlock: SlidingItemState<RoomItemId>;
  ball: SlidingItemState<RoomItemId>;

  lamp: {
    /**
     * if true, the lamp is not shining (emitting its light beam)
     */
    disabled: boolean;
    /**
     * the first segment of the beam this lamp is currently emitting - the head
     * of a linked list chained through each segment's `next`. Undefined when the
     * lamp isn't shining. Transient (recast every tick)
     */
    firstBeam?: RoomItemId;
  };
  lightBeam: {
    /** how this (straight segment of a) beam ends */
    end: LightBeamEnd;
    /**
     * the next segment along this beam's path (after a reflection, or the next
     * row up), or undefined at the beam's end - so a lamp's segments form a
     * linked list that can be walked to reuse or tidy up without id bookkeeping
     */
    next?: RoomItemId;
  };
  mirror: {
    /** the current orientation of the mirror's plane */
    orientation: MirrorOrientation;
    /**
     * which way (in screen terms) the mirror last turned - decided by which
     * side of the pane's centre it was pushed on. The flip transition frame
     * renders the pane mid-turn in this direction
     */
    flipDirection?: "anticlockwise" | "clockwise";
    /**
     * the room time the mirror was last touched - stays fresh while being
     * pushed against, to debounce flipping (like switches)
     */
    lastFlippedAtRoomTime?: number;
    /**
     * the room time the mirror last actually rotated to its other
     * orientation - used to briefly render the axis-aligned transition
     * frame so the eye can track the 90° rotation
     */
    flippedAtRoomTime?: number;
  };

  pickup: FreeItemState<RoomItemId> & {
    /**
     * the interaction that collects the pickup
     */
    disappearing: Disappear;
  };
  lift: LiftState<RoomId, RoomItemId>; // copying the config into the state means that these settings are mutable at run-time. eg, by switches;
  firedDoughnut: {
    vels: {
      fired: Xyz;
    };
    disappearing: Disappear;
  };

  stopAutowalk: EmptyObject;
  conveyor: Simplify<
    SetRequired<
      Omit<
        ItemInPlayConfig<"conveyor", RoomId, RoomItemId>,
        // optional in the config, but in the state null for not disappearing:
        | "disappearing"
        // switches can't change times, so they stay in the config:
        | "times"
      >, // copying the config into the state means that these settings are mutable at run-time. eg, by switches
      // optional in the config, but always set in the state:
      "disabled"
    > & { disappearing: ListedDisappearingState<"conveyor"> }
  >;
  switch: {
    /**
     * the frame this switch was last touched on. Some touches (switched, scrolls) only count if they are touched and weren't
     * already touched on the previous frame
     *
     * this is only optional because was introduced once saves existed in the wild - where undefined,
     * should be read with `?? neverTime`
     */
    lastToggledAtRoomTime?: number;
    isOn: boolean;
    /** disabled switches can't be toggled */
    disabled: boolean;
  };
  button: {
    pressed: boolean;
    /** disabled buttons can't be pressed */
    disabled: boolean;
  };
  timer: Merge<
    ItemConfigMap<RoomId, RoomItemId, SceneryName>["timer"],
    {
      lastFiredAtRoomTime: number;
      isOn: boolean;
      /** disabled timers don't fire */
      disabled: boolean;
    }
  >;
  charles: FreeItemState<RoomItemId> & {
    facing: Xy;
    disabled: boolean;
  };

  scroll: FreeItemState<RoomItemId>;

  cursor: {
    /** the face of the block the pointer hits, as an outward unit vector */
    face: Xyz;
    /**
     * is this cursor valid in this location and for the tool
     */
    valid: boolean;
  };

  soundEffect: {
    /** if the sound was already played, don't play it again on room being rendered a second time */
    played: boolean;
  };
} & {
  [T in MonsterItemType]: MonsterState<T, RoomItemId>;
};
