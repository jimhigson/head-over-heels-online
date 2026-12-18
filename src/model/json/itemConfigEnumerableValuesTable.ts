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
import {
  type ConfigEnumerableValues,
  type ConfigFromEnumerableValues,
  numberPlaceholder,
  type WithoutPlaceholders,
  type WithPlaceholderNumbers,
} from "./ConfigFromEnumerableValues";
import { deadlyBlockStyles, portableBlockStyles } from "./ItemConfigMap";
import type { JsonItemType } from "./JsonItem";
import {
  booleanValues,
  type JsonLocomotion,
  optionalBooleanValues,
  type WakesOn,
} from "./utilityJsonConfigTypes";

/**
 * the values each item type's config fields allow, for the fields that take
 * one of a list of values - the single source of truth, from which those
 * fields' types in `ItemConfigMap` are derived. Every json item type has a
 * row, empty where none of its fields take a listed value. A field whose
 * value decides which other fields a config has (eg a conveyor's
 * `direction`, a floor's `floorType`) stays in its union
 */
export const itemConfigEnumerableValuesTable = {
  bubbleRobot: {
    locomotion: ["patrol-randomly-xy8"],
    disabled: optionalBooleanValues,
  },
  computerBot: {
    locomotion: [
      // moonbase16
      "patrol-randomly-xy4-and-reverse",
      "towards-on-shortest-axis-xy4",
    ],
    direction: directionsXy4,
    disabled: optionalBooleanValues,
  },
  dalek: {
    locomotion: ["patrol-randomly-diagonal"],
    disabled: optionalBooleanValues,
  },
  elephant: {
    locomotion: ["patrol-randomly-xy4"],
    disabled: optionalBooleanValues,
  },
  elephantHead: {
    locomotion: ["turn-to-player"],
    direction: directionsXy4,
    // is always unmoving:
    disabled: optionalBooleanValues,
  },
  emperor: {
    locomotion: [
      "towards-analogue",
      { type: "towards-analogue", walkTowardsRadius: "$number" },
    ],
    disabled: optionalBooleanValues,
  },
  emperorsGuardian: {
    locomotion: [
      "towards-analogue-unless-planet-crowns",
      {
        type: "towards-analogue-unless-planet-crowns",
        walkTowardsRadius: "$number",
      },
    ],
    disabled: optionalBooleanValues,
  },
  helicopterBug: {
    locomotion: [
      // blacktooth53market
      "towards-analogue",
      { type: "towards-analogue", walkTowardsRadius: "$number" },
      "patrol-randomly-xy8",
    ],
    disabled: optionalBooleanValues,
  },
  homingBot: {
    locomotion: ["towards-tripped-on-axis-xy4"],
    disabled: optionalBooleanValues,
  },
  monkey: {
    locomotion: [
      // moonbase16
      "patrol-randomly-xy4",
      "towards-on-shortest-axis-xy4",
    ],
    direction: directionsXy4,
    disabled: optionalBooleanValues,
  },
  skiHead: {
    locomotion: [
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
    locomotion: [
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
    locomotion: ["towards-on-shortest-axis-xy4"],
    direction: directionsXy4,
    // left out (the default) or false: walking around normally. True: charging
    disabled: optionalBooleanValues,
    wakesOn: [
      // left out (the default): a charging cyberman does not wake up when approached
      undefined,
      // can wake up from charging:
      "player-near",
      { type: "player-near", radius: "$number" },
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
    /**
     * disabled teleporters don't teleport until a controller enables them
     */
    disabled: optionalBooleanValues,
  },
  barrier: {
    // the axis the barrier runs along
    axis: axesXy,
    // disappearing barriers disappear on being touched:
    disappearing: optionalBooleanValues,
  },
  block: {
    // disappearing blocks disappear on being stood on (never touched):
    disappearing: optionalBooleanValues,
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
    // disappearing conveyors disappear on being stood on (never touched):
    disappearing: optionalBooleanValues,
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
    /**
     * how long between emissions?
     */
    period: [numberPlaceholder],
    /**
     * how many total should this emitter emit? Null for no limit
     */
    maximum: [numberPlaceholder, null],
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
    top: [numberPlaceholder],
    bottom: [numberPlaceholder],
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
    locomotion: [
      "back-forth",
      "clockwise",
      "towards-analogue",
      { type: "towards-analogue", walkTowardsRadius: "$number" },
    ],
    /* if this item starts disabled */
    // left out (the default) or false: already moving when enter room. True:
    // needs to be enabled by a switch, unless it wakes
    disabled: optionalBooleanValues,
    wakesOn: [
      // left out (the default): only a switch enables it
      undefined,
      // enabled when stood on
      "stand",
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
    locomotion?: readonly WithPlaceholderNumbers<JsonLocomotion>[];
    disabled?: readonly (boolean | undefined)[];
    wakesOn?: readonly WithPlaceholderNumbers<undefined | WakesOn>[];
  }
>;

/**
 * the config fields of an item type that `itemConfigEnumerableValuesTable` gives the values of
 */
export type ItemConfigFromEnumerableValues<T extends JsonItemType> =
  ConfigFromEnumerableValues<(typeof itemConfigEnumerableValuesTable)[T]>;

/**
 * the item types whose config has `Field`, with its values listed
 */
export type ItemTypeWithConfigField<Field extends string> = {
  [T in JsonItemType]: Field extends (
    keyof (typeof itemConfigEnumerableValuesTable)[T]
  ) ?
    T
  : never;
}[JsonItemType];

/**
 * the item types that move themselves, in the pattern of their config's `locomotion`
 */
export type LocomotiveItemType = ItemTypeWithConfigField<"locomotion">;

/**
 * the item types whose config has a `direction`, with its values listed
 */
export type DirectionalItemType = ItemTypeWithConfigField<"direction">;

/**
 * the self-moving item types whose config gives a direction, so a controller can turn them
 */
export type DirectionalLocomotiveItemType = Extract<
  LocomotiveItemType,
  DirectionalItemType
>;

export const isItemTypeWithConfigField = <Field extends string>(
  itemType: JsonItemType,
  field: Field,
): itemType is ItemTypeWithConfigField<Field> =>
  field in itemConfigEnumerableValuesTable[itemType];

/**
 * a config field that `itemConfigEnumerableValuesTable` lists the values of,
 * for some item type
 */
export type EnumerableConfigField = {
  [T in JsonItemType]: keyof (typeof itemConfigEnumerableValuesTable)[T];
}[JsonItemType];

/**
 * a value listed for config field `Field`, by any item type with it
 */
export type ListedConfigValue<Field extends EnumerableConfigField> =
  // distributed, so a union of fields gives the values of each:
  Field extends unknown ?
    {
      [
        T in ItemTypeWithConfigField<Field>
      ]: (typeof itemConfigEnumerableValuesTable)[T] extends {
        readonly [K in Field]: readonly (infer Listed)[];
      } ?
        Listed
      : never;
    }[ItemTypeWithConfigField<Field>]
  : never;

/**
 * a value config json holds for config field `Field` - undefined where it is
 * left out
 */
export type ConfigFieldValue<Field extends EnumerableConfigField> =
  WithoutPlaceholders<ListedConfigValue<Field>>;

/**
 * the values an item type lists for a config field, or undefined where its
 * config has no such field
 */
export const listedConfigValues = <Field extends EnumerableConfigField>(
  itemType: JsonItemType,
  field: Field,
): readonly ListedConfigValue<Field>[] | undefined => {
  const configValues: ConfigEnumerableValues =
    itemConfigEnumerableValuesTable[itemType];
  // the table lists each field's values as its type gives them:
  return configValues[field] as readonly ListedConfigValue<Field>[] | undefined;
};
