import { exportedSoundIds } from "../../_generated/sfxdex/soundIds";
import { planets } from "../../sprites/planets";
import { emptyObject } from "../../utils/empty";
import {
  axesXy,
  directionsXy4,
  directionsXy8,
  directionsZ,
} from "../../utils/vectors/vectors";
import { mirrorOrientations } from "../MirrorOrientation";
import { characterNames, individualCharacterNames } from "../modelTypes";
import type {
  ConfigEnumerableValues,
  ConfigFromEnumerableValues,
  WithPlaceholderNumbers,
} from "./ConfigFromEnumerableValues";
import { deadlyBlockStyles, portableBlockStyles } from "./ItemConfigMap";
import type { JsonItemType } from "./JsonItem";
import {
  booleanValues,
  type Disabled,
  type JsonMovement,
  optionalBooleanValues,
} from "./utilityJsonConfigTypes";

/**
 * the values each item type's config fields allow, for the fields that take
 * one of a list of values - the single source of truth, from which those
 * fields' types in `ItemConfigMap` are derived. Every json item type has a
 * row, empty where none of its fields take a listed value. A field whose
 * value decides which other fields a config has (eg a conveyor's
 * `direction`, a floor's `floorType`) stays in its union
 */
export const itemConfigEnumerableValues = {
  bubbleRobot: {
    movement: ["patrol-randomly-xy8"],
    disabled: optionalBooleanValues,
  },
  computerBot: {
    movement: [
      // moonbase16
      "patrol-randomly-xy4-and-reverse",
      "towards-on-shortest-axis-xy4",
    ],
    direction: directionsXy4,
    disabled: optionalBooleanValues,
  },
  dalek: {
    movement: ["patrol-randomly-diagonal"],
    disabled: optionalBooleanValues,
  },
  elephant: {
    movement: ["patrol-randomly-xy4"],
    disabled: optionalBooleanValues,
  },
  elephantHead: {
    movement: ["turn-to-player"],
    direction: directionsXy4,
    // is always unmoving:
    disabled: optionalBooleanValues,
  },
  emperor: {
    movement: [
      "towards-analogue",
      { type: "towards-analogue", walkTowardsRadius: "$number" },
    ],
    disabled: optionalBooleanValues,
  },
  emperorsGuardian: {
    movement: [
      "towards-analogue-unless-planet-crowns",
      {
        type: "towards-analogue-unless-planet-crowns",
        walkTowardsRadius: "$number",
      },
    ],
    disabled: optionalBooleanValues,
  },
  helicopterBug: {
    movement: [
      // blacktooth53market
      "towards-analogue",
      { type: "towards-analogue", walkTowardsRadius: "$number" },
      "patrol-randomly-xy8",
    ],
    disabled: optionalBooleanValues,
  },
  homingBot: {
    movement: ["towards-tripped-on-axis-xy4"],
    disabled: optionalBooleanValues,
  },
  monkey: {
    movement: [
      // moonbase16
      "patrol-randomly-xy4",
      "towards-on-shortest-axis-xy4",
    ],
    direction: directionsXy4,
    disabled: optionalBooleanValues,
  },
  skiHead: {
    movement: [
      // #bookworld31
      "back-forth",
      "clockwise",
      // remake
      "forwards",
    ],
    direction: directionsXy4,
    disabled: optionalBooleanValues,
    style: ["greenAndPink", "starsAndStripes"],
  },
  turtle: {
    movement: [
      "back-forth",
      "clockwise",
      // remake
      "anticlockwise",
      "forwards",
    ],
    direction: directionsXy4,
    disabled: optionalBooleanValues,
  },
  cyberman: {
    movement: ["towards-on-shortest-axis-xy4"],
    direction: directionsXy4,
    disabled: [
      // left out (the default) or false: walking around normally
      undefined,
      false,
      // can wake up from charging:
      "until-player-near",
      { type: "until-player-near", wakeIfNearRadius: "$number" },
      // true: charging and does not wake up when approached
      true,
    ],
  },
  door: {
    // the direction this door takes the character when they walk through it
    direction: directionsXy4,
  },
  floatingText: {
    /**
     * if true, lines oscillate horizontally as they rise
     */
    sway: optionalBooleanValues,
  },
  wall: {
    direction: directionsXy4,
  },
  teleporter: {
    /**
     * the teleporter only works once this planet has been liberated (its crown
     * collected); always works when not given
     */
    disabledUntilPlanetLiberated: [undefined, ...planets],
  },
  barrier: {
    // the axis the barrier runs along
    axis: axesXy,
    // barriers can only disappear on touch:
    disappearing: [undefined, { on: "touch" }],
  },
  block: {
    // blocks can only disappear on stand (never touch):
    disappearing: [undefined, { on: "stand" }],
  },
  deadlyBlock: {
    style: deadlyBlockStyles,
    disabled: optionalBooleanValues,
  },
  moveableDeadly: {
    // these can move (fall, be pushed etc) and are deadly
    style: ["deadFish"],
  },
  slidingDeadly: {
    // these can move (fall, be pushed etc) and are deadly
    style: ["spikyBall"],
    // should this sprite (initially at rest) be on frame 1 or 2? allows some variation
    startingPhase: [1, 2],
  },
  conveyor: {
    disabled: optionalBooleanValues,
    // conveyors can only disappear on stand (never touch):
    disappearing: [undefined, { on: "stand" }],
  },
  player: {
    which: individualCharacterNames,
  },
  sceneryPlayer: {
    which: characterNames,
    direction: directionsXy8,
  },
  sceneryCrown: {
    planet: planets,
  },
  emitter: {
    /**
     * if true, only emits while the currently selected player overlaps the emitter's bounds; timing resets on each entry
     */
    whenPlayerInside: optionalBooleanValues,
    /**
     * The sound to play on emit, undefined to use the default sound, or null for no sound
     */
    sound: [undefined, null, ...exportedSoundIds],
    /**
     * disabled emitters don't emit until a controller enables them
     */
    disabled: optionalBooleanValues,
  },
  firedDoughnut: {
    // the direction of travel
    direction: directionsXy8,
  },
  lift: {
    /**
     * which way the lift starts going
     */
    direction: directionsZ,
    /**
     * disabled lifts don't move until a controller enables them
     */
    disabled: optionalBooleanValues,
  },
  bubbles: {
    // actually not using any other styles, the game looks better with just white,
    // could remove this:
    style: ["white"],
  },
  lamp: {
    /**
     * the direction the lamp shines its light beam in, when not disabled
     */
    direction: directionsXy4,
    /**
     * if the lamp starts disabled (not shining) when the room loads.
     * undefined is treated as false
     */
    disabled: optionalBooleanValues,
  },
  mirror: {
    /**
     * the initial orientation of the mirror's plane
     */
    orientation: mirrorOrientations,
  },
  portableBlock: {
    style: portableBlockStyles,
  },
  charles: {
    disabled: optionalBooleanValues,
  },
  movingPlatform: {
    // in the source, called its locomotion - see JsonMovement:
    movement: [
      "back-forth",
      "clockwise",
      "towards-analogue",
      { type: "towards-analogue", walkTowardsRadius: "$number" },
    ],
    /* if this item starts disabled */
    disabled: [
      // left out (the default) or false: already moving when enter room
      undefined,
      false,
      // enabled when stood on
      "until-stand",
      // true: needs to be enabled by a switch
      true,
    ],
    direction: directionsXy4,
  },
  slidingBlock: {
    // non-deadly sliding puck - eg the arrows in the centre of the moonbase
    // in the middle of the teleporter rooms
    style: ["book", "puck"],
  },
  switch: {
    initiallyOn: booleanValues,
    /**
     * disabled switches can't be toggled until a controller enables them
     */
    disabled: optionalBooleanValues,
  },
  button: {
    /**
     * disabled buttons can't be pressed until a controller enables them
     */
    disabled: optionalBooleanValues,
  },
  timer: {
    initiallyOn: booleanValues,
    /**
     * If true, the timer will start disabled until a controller enables it.
     * Default is false (enabled on load)
     */
    disabled: optionalBooleanValues,
  },
  ball: emptyObject,
  floor: emptyObject,
  hushPuppy: emptyObject,
  joystick: {
    /**
     * disabled joysticks don't control anything until a controller enables them
     */
    disabled: optionalBooleanValues,
  },
  pickup: emptyObject,
  portableTeleporter: emptyObject,
  pushableBlock: emptyObject,
  spikes: emptyObject,
  spring: emptyObject,
} as const satisfies Record<
  string,
  ConfigEnumerableValues & {
    movement?: readonly WithPlaceholderNumbers<JsonMovement>[];
    disabled?: readonly WithPlaceholderNumbers<Disabled | undefined>[];
  }
>;

/**
 * the config fields of an item type that `itemConfigEnumerableValues` gives the values of
 */
export type ItemConfigFromEnumerableValues<T extends JsonItemType> =
  ConfigFromEnumerableValues<(typeof itemConfigEnumerableValues)[T]>;

/**
 * the item types whose config has `Field`, with its values listed
 */
export type ItemTypeWithConfigField<Field extends string> = {
  [T in JsonItemType]: Field extends (
    keyof (typeof itemConfigEnumerableValues)[T]
  ) ?
    T
  : never;
}[JsonItemType];

/**
 * the item types that move themselves, in the pattern of their config's `movement`
 */
export type LocomotiveItemType = ItemTypeWithConfigField<"movement">;

/**
 * the item types whose config has a `direction`, with its values listed
 */
export type DirectionalItemType = ItemTypeWithConfigField<"direction">;

export const isItemTypeWithConfigField = <Field extends string>(
  itemType: JsonItemType,
  field: Field,
): itemType is ItemTypeWithConfigField<Field> =>
  field in itemConfigEnumerableValues[itemType];
