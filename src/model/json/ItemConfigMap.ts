import type { DistributedOmit, EmptyObject } from "type-fest";

import type { MarkdownPageName } from "../../manual/pages";
import type { PlanetName, SceneryName } from "../../sprites/planets";
import type { Subset } from "../../utils/Subset";
import type { WritableNonEmptyTuple } from "../../utils/types/WritableNonEmptyTuple";
import type { Xy, Xyz } from "../../utils/vectors/vectors";
import type { ItemConfigFromEnumerableValues } from "./itemConfigEnumerableValues";
import type { JsonItemUnion } from "./JsonItem";
import type { MonsterItemType } from "./MonsterItemType";
import type {
  ButtonConfig,
  SwitchConfig,
  SwitchItemModificationUnion,
} from "./SwitchConfig";
import type {
  BlockStyle,
  ConsolidatableConfig,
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
  | "spring"
  | MonsterItemType;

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
export const deadlyBlockStyles = ["volcano", "toaster"] as const;
export type DeadlyBlockStyle = (typeof deadlyBlockStyles)[number];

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
  toItemId?: string;
  meta?: {
    toSubRoom?: string;
  };
} & ItemConfigFromEnumerableValues<"door">;

type TeleporterConfig<RoomId extends string> = ConsolidatableConfig & {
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
} & ItemConfigFromEnumerableValues<"teleporter">;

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
  } & ItemConfigFromEnumerableValues<"floatingText">;

  floor: FloorConfig<ScN>;
  wall: WallJsonConfig<ScN>;
  teleporter: TeleporterConfig<RoomId>;
  portableTeleporter: TeleporterConfig<RoomId>;
  barrier: ConsolidatableConfig & ItemConfigFromEnumerableValues<"barrier">;
  block: (
    | (ConsolidatableConfig & {
        style: Exclude<BlockStyle, "tower">;
      })
    // towers are cylindrical and only stack vertically so they don't
    // distort too badly under animated camera angle transition
    | {
        style: "tower";
        times?: { z?: number };
      }
  ) &
    ItemConfigFromEnumerableValues<"block">;
  deadlyBlock: ConsolidatableConfig &
    ItemConfigFromEnumerableValues<"deadlyBlock">;
  spikes: ConsolidatableConfig;
  moveableDeadly: ItemConfigFromEnumerableValues<"moveableDeadly">;
  slidingDeadly: ItemConfigFromEnumerableValues<"slidingDeadly">;
  // a run of conveyor tiles may only repeat along the axis the belt runs on:
  // away/towards run on y, left/right run on x
  conveyor: {
    /** speed multiplier — undefined is treated as 1 (original game speed) */
    speed?: number;
  } & ItemConfigFromEnumerableValues<"conveyor"> &
    (
      | { direction: "away" | "towards"; times?: { y?: number } }
      | { direction: "left" | "right"; times?: { x?: number } }
    );
  hushPuppy: ConsolidatableConfig;
  pickup: PickupConfig;
  player: ItemConfigFromEnumerableValues<"player">;
  /** non-playable but looks like the playable char - for the final room */
  sceneryPlayer: ItemConfigFromEnumerableValues<"sceneryPlayer">;
  /**
   * the crowns in the final room - these are for decoration and can't be collected
   */
  sceneryCrown: ItemConfigFromEnumerableValues<"sceneryCrown">;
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

    /**
     * offset in blocks applied to the emission position
     */
    offset?: Partial<Xyz>;
  } & ItemConfigFromEnumerableValues<"emitter">;
  firedDoughnut: ItemConfigFromEnumerableValues<"firedDoughnut">;
  lift: {
    top: number;
    bottom: number;
  } & ItemConfigFromEnumerableValues<"lift">;
  bubbles: ItemConfigFromEnumerableValues<"bubbles"> & {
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
  // emits a beam of light along an axis when activated
  lamp: ItemConfigFromEnumerableValues<"lamp"> & {
    /**
     * lamps can be stacked to double/triple height - a beam is then emitted
     * from every block of the stack
     */
    times?: { z: number };
  };
  // reflects light beams; sits at 45° to the orthogonal axes
  mirror: ItemConfigFromEnumerableValues<"mirror"> & {
    /**
     * mirrors can be stacked to double/triple height - the whole stack is
     * one pane that flips together
     */
    times?: { z: number };
  };
  portableBlock: ItemConfigFromEnumerableValues<"portableBlock">;
  charles: ItemConfigFromEnumerableValues<"charles">;
  movingPlatform: ItemConfigFromEnumerableValues<"movingPlatform">;
  slidingBlock: ItemConfigFromEnumerableValues<"slidingBlock">;
  ball: EmptyObject;
  pushableBlock: EmptyObject;
  spring: EmptyObject;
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
  } & ItemConfigFromEnumerableValues<"joystick">;
  // periodically toggles switch-style modifications on other items
  timer: ItemConfigFromEnumerableValues<"timer"> & {
    period: number;
    delay?: number;
    controls: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
  };
} & {
  [T in MonsterItemType]: ItemConfigFromEnumerableValues<T>;
};
