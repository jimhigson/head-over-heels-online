import type { DistributedOmit } from "type-fest";

import type { ExportedSoundId } from "../../_generated/sfxdex/soundIds";
import type { MarkdownPageName } from "../../manual/pages";
import type { PlanetName, SceneryName } from "../../sprites/planets";
import type { Subset } from "../../utils/Subset";
import type { WritableNonEmptyTuple } from "../../utils/types/WritableNonEmptyTuple";
import type {
  AxisXy,
  DirectionXy4,
  DirectionXy8,
  DirectionXyz4,
  Xy,
  Xyz,
} from "../../utils/vectors/vectors";
import type { Disappear } from "../Disappear";
import type { MirrorOrientation } from "../MirrorOrientation";
import type { CharacterName } from "../modelTypes";
import type { JsonItemUnion } from "./JsonItem";
import type { MonsterJsonConfig } from "./MonsterJsonConfig";
import type {
  ButtonConfig,
  SwitchConfig,
  SwitchItemModificationUnion,
} from "./SwitchConfig";
import type {
  ActivatedWhenSubset,
  BlockStyle,
  ConsolidatableConfig,
  MovementsSubset,
} from "./utilityJsonConfigTypes";
import type { WallJsonConfig } from "./WallJsonConfig";

export type ScrollConfig =
  | {
      gives: "scroll";
      source: "inline";
      markdown: string | WritableNonEmptyTuple<string>;
    }
  | {
      gives: "scroll";
      source: "manual";
      page: MarkdownPageName;
    };

type PickupConfig =
  | {
      gives: "crown";
      planet: PlanetName;
    }
  | {
      gives:
        | "bag"
        | "doughnuts"
        | "extra-life"
        | "fast"
        | "hooter"
        | "jumps"
        | "reincarnation" // alive fish are pickups, dead fish are (styled) moveableDeadly
        | "shield";
    }
  | ScrollConfig;

/**
 * listed, not derived from FreeItemTypes: emitter state holds this type, so
 * deriving it from in-play state would be circular
 */
type EmittableItemType =
  | "ball"
  | "charles"
  | "firedDoughnut"
  | "floatingText"
  | "monster"
  | "moveableDeadly"
  | "movingPlatform"
  | "pickup"
  | "portableBlock"
  | "portableTeleporter"
  | "pushableBlock"
  | "sceneryCrown"
  | "sceneryPlayer"
  | "slidingBlock"
  | "slidingDeadly"
  | "spring";

export type EmittableItemJson = Extract<
  JsonItemUnion,
  {
    type: EmittableItemType;
  }
>;

export type EmittableItemRecipe = DistributedOmit<
  EmittableItemJson,
  "position"
>;

export type WeightedEmittableItemRecipe = {
  emits: EmittableItemRecipe;
  /**
   * relative chance of this recipe being chosen. Weights are relative to each
   * other, so they need not add up to anything. 0 is allowed, but if every
   * weight is 0 the recipes are chosen with equal probability.
   * undefined is treated as 1
   */
  probabilityWeight?: number;
};

export type CyclicEmits = {
  type: "cyclic";
  /**
   * recipes emitted in order, starting again from the first after the last
   */
  cycle: WritableNonEmptyTuple<EmittableItemRecipe>;
};

export type ProbabilisticEmits = {
  type: "probabilistic";
  /**
   * one of these is chosen at random for each emission, pseudo-randomly from
   * the emitter's hash and the room time, so the same emission at the same
   * time in the same room always chooses the same recipe
   */
  choices: WritableNonEmptyTuple<WeightedEmittableItemRecipe>;
};

export type EmitterEmits =
  CyclicEmits | EmittableItemRecipe | ProbabilisticEmits;

export const portableBlockStyles = ["cube", "drum", "sticks"] as const;
type PortableBlockStyle = (typeof portableBlockStyles)[number];
export const deadlyBlockStyles = ["volcano", "toaster"] as const;
export type DeadlyBlockStyle = (typeof deadlyBlockStyles)[number];

export const liftDirections = ["up", "down"] as const satisfies DirectionXyz4[];
export type LiftDirection = (typeof liftDirections)[number];

export type FloorType = "deadly" | "none" | "standable";

/** "$$final" is a special value - the door exits the game, ie, at the end of the game */
export const exitGameRoomId = "$$final";
/** "$$final" is a special value - the door exits the game, ie, at the end of the game */
export type ExitGameRoomId = typeof exitGameRoomId;

/** "$$nowhere" is a special value - the door or teleporter isn't wired up to a room yet */
export const nowhereRoomId = "$$nowhere";
/** "$$nowhere" is a special value - the door or teleporter isn't wired up to a room yet */
export type NowhereRoomId = typeof nowhereRoomId;

export type DoorConfig<RoomId extends string> = {
  toRoom: ExitGameRoomId | RoomId;
  /**
   * the id of the door in the destination room. This usually does not need to be given
   * since the game can choose the door facing the right way from the destination room.
   * only give this if there are multiple doors in the same direction between the two
   * rooms */
  toDoor?: string;
  // the direction this door takes the character when they walk through it
  direction: DirectionXy4;
  meta?: {
    toSubRoom?: string;
  };
};

type TeleporterConfig<RoomId extends string> = ConsolidatableConfig & {
  /**
   * the teleporter only works once this planet has been liberated (its crown
   * collected); always works when not given
   */
  activatedIfPlanetLiberated?: PlanetName;
  /**
   * disabled teleporters don't teleport until a controller enables them
   */
  disabled?: boolean;
  /**
   * an item in the destination room this teleporter should go to - the
   * player will be moved to atop this item
   *
   * If not given, will find the (only teleporter) in the destination room
   *
   * note: not RoomItemId because that is the ids of items in *this* room, but this
   * is pointing to another room
   */
  toItemId?: string;
  /**
   * note that if the other room contains exactly one teleporter, we need not
   * give the position or the item.
   **/
  toRoom?: ExitGameRoomId | RoomId;
};

/**
 * floor xy is optional, left out is a unit-size floor, like
 * for other item types
 */
type FloorTimes = Partial<Xy>;

export type FloorConfig<ScN extends SceneryName> =
  | {
      /** the room has no floor, but it is included to draw the floor edge */
      floorType: Subset<FloorType, "none">;
      times?: FloorTimes;
    }
  | {
      floorType: Subset<FloorType, "deadly">;
      times?: FloorTimes;
    }
  | {
      floorType: Subset<FloorType, "standable">;
      scenery: ScN;
      times?: FloorTimes;
    };

export type ItemConfigMap<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
  ScN extends SceneryName = SceneryName,
> = {
  door: DoorConfig<RoomId>;

  floatingText: {
    /** the lines of text to display, each rendered as a separate row */
    textLines: WritableNonEmptyTuple<string>;
    /**
     * the room time when this floating text starts; used to calculate the rise animation age.
     * if not given, will start right away at time zero.
     * if given, will delay starting until this time
     */
    appearanceRoomTime?: number;
    /** if true, lines oscillate horizontally as they rise */
    sway?: boolean;
  };

  floor: FloorConfig<ScN>;
  wall: WallJsonConfig<ScN>;
  teleporter: TeleporterConfig<RoomId>;
  portableTeleporter: TeleporterConfig<RoomId>;
  barrier: ConsolidatableConfig & {
    // the axis the barrier runs along
    axis: AxisXy;
    // barriers can only disappear on touch:
    disappearing?: Subset<Disappear, { on: "touch" }>;
  };
  block:
    | (ConsolidatableConfig & {
        style: Exclude<BlockStyle, "tower">;
        // barriers can only disappear on stand (never touch):
        disappearing?: Subset<Disappear, { on: "stand" }>;
      })
    // towers are cylindrical and only stack vertically so they don't
    // distort too badly under animated camera angle transition
    | {
        style: "tower";
        times?: { z?: number };
        disappearing?: Subset<Disappear, { on: "stand" }>;
      };
  deadlyBlock: ConsolidatableConfig & {
    style: DeadlyBlockStyle;
    disabled?: boolean;
  };
  spikes: ConsolidatableConfig;
  moveableDeadly: {
    // these can move (fall, be pushed etc) and are deadly
    style: "deadFish";
  };
  slidingDeadly: {
    // these can move (fall, be pushed etc) and are deadly
    style: "spikyBall";
    // should this sprite (initially at rest) be on frame 1 or 2? allows some variation
    startingPhase: 1 | 2;
  };
  // a run of conveyor tiles may only repeat along the axis the belt runs on:
  // away/towards run on y, left/right run on x
  conveyor: {
    /** speed multiplier — undefined is treated as 1 (original game speed) */
    speed?: number;
    disabled?: boolean;
    // conveyors can only disappear on stand (never touch):
    disappearing?: Subset<Disappear, { on: "stand" }>;
  } & (
    | { direction: "away" | "towards"; times?: { y?: number } }
    | { direction: "left" | "right"; times?: { x?: number } }
  );
  hushPuppy: ConsolidatableConfig;
  pickup: PickupConfig;
  player: {
    which: CharacterName;
  };
  /** non-playable but looks like the playable char - for the final room */
  sceneryPlayer: {
    which: CharacterName;
    startDirection: DirectionXy8;
  };
  sceneryCrown: {
    planet: PlanetName;
  };
  emitter: {
    /**
     * what does this emitter emit? Could be (potentially) any free item. Can
     * also cycle through several recipes in order, or choose between them
     * pseudo-randomly
     */
    emits: EmitterEmits;
    /**
     * how long between emissions?
     */
    period: number;

    /**
     * how long to delay until the first emitting?
     * after this time the first emit will happen, then all others will
     * continue at the period interval.
     * undefined is treated the same as 0
     */
    delay?: number;

    /**
     * how many total should this emitter emit? Null for no limit
     */
    maximum: null | number;

    /**
     * How many items emitted from this emitter can be in the room at once?
     * If undefined, no limit. If already this many items in the room, the
     * items will have to be removed from the room before more can be emitted
     * (for example, collecting an emitted pickup)
     */
    maximumAtOnce?: number;

    /**
     * size of the emitter's collision volume in blocks; one block if undefined.
     * Items are emitted centred on it in x and y, standing on its base
     */
    times?: Partial<Xyz>;

    /** if true, only emits while the currently selected player overlaps the emitter's bounds; timing resets on each entry */
    whenPlayerInside?: boolean;

    /**
     * offset in blocks applied to the emission position
     */
    offset?: Partial<Xyz>;

    /** The sound to play on emit, undefined to use the default sound, or null for no sound */
    sound?: ExportedSoundId | null;
  };
  firedDoughnut: {
    // if the doughnut is given via json, can be used to give its direction
    // of travel.
    direction?: DirectionXy8;
  };
  lift: {
    top: number;
    bottom: number;
    /**
     * which way the lift starts going - defaults to 'up' if not given
     */
    startDirection?: LiftDirection;
  };
  bubbles: {
    // actually not using any other styles, the game looks better with just white,
    // could remove this:
    style: "white";
    /**
     * it is the bubbles that play the sound when something is fading
     * out, not the item itself. This property helps us know which sound
     * to play
     */
    was:
      | { type: "disappearing" }
      | { type: "firedDoughnut" }
      | { type: "hushPuppy" }
      | { type: "pickup"; gives: PickupConfig["gives"] };
  };
  lamp: {
    /** the direction the lamp shines its light beam in, when activated */
    direction: DirectionXy4;
    /**
     * if the lamp starts activated (shining) when the room loads.
     * undefined is treated as true
     */
    activated?: boolean;
    /**
     * lamps can be stacked to double/triple height - a beam is then emitted
     * from every block of the stack
     */
    times?: { z: number };
  };
  mirror: {
    /** the initial orientation of the mirror's plane */
    orientation: MirrorOrientation;
    /**
     * mirrors can be stacked to double/triple height - the whole stack is
     * one pane that flips together
     */
    times?: { z: number };
  };
  monster: MonsterJsonConfig;
  portableBlock: {
    style: PortableBlockStyle;
  };
  charles: {
    activated?: boolean;
  };
  movingPlatform: {
    // in the source, called its locomotion - see JsonMovement:
    movement:
      | { type: "towards-analogue"; walkTowardsRadius: number }
      | MovementsSubset<"back-forth" | "clockwise" | "towards-analogue">;
    /* if this item starts initially activated */
    activated: ActivatedWhenSubset<
      // off : needs to be turned on by a switch
      | "off"
      // on : already moving when enter room
      | "on"
      // turns on when stood on
      | "on-stand"
    >;
    startDirection: DirectionXy4;
  };
  slidingBlock: {
    // non-deadly sliding puck - eg the arrows in the centre of the moonbase
    // in the middle of the teleporter rooms
    style: "book" | "puck";
  };
  book: {
    // books are like pushableBlocks, but have orientation and are only sometimes movable.
    // almost all are x-aligned
    slider?: boolean;
  };
  switch: SwitchConfig<
    RoomId,
    /** ids of items in this room */
    RoomItemId
  >;
  button: ButtonConfig<
    RoomId,
    /** ids of items in this room */
    RoomItemId
  >;
  joystick: {
    /**
     * item ids of all the items (probably Charles) that this joystick controls.
     * if omitted, the joystick controls every charles in its room — which is
     * how the original game always behaved.
     */
    controls?: RoomItemId[];
  };
  timer: {
    period: number;
    delay?: number;
    initiallyOn: boolean;
    /**
     * If true, the timer will start deactivated until a controller enables it.
     * Default is false (activated on load)
     */
    disabled?: boolean;
    modifies: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
  };
};
