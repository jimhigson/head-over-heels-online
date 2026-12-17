import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { LocomotiveItemType } from "../../../model/json/itemConfigEnumerableValuesTable";
import type { JsonItemType, JsonItemUnion } from "../../../model/json/JsonItem";
import { neverTime } from "../../../utils/neverTime";
import { omit } from "../../../utils/pick";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import {
  type Aabb,
  boxWithSize,
  originXyz,
  scaleXyz,
} from "../../../utils/vectors/vectors";
import { moveSpeedPixPerMs } from "../../physics/mechanicsConstants";
import {
  defaultBaseState,
  defaultFreeItemState,
  defaultFreeItemStateVels,
} from "./itemDefaultState";
import { positionCentredInBlock } from "./positionCentredInBlock";

/**
 * json item types whose initial state get built here int this files
 * (others are more special and create in their own loaders)
 */
type StateBuiltJsonItemType = Exclude<
  JsonItemType,
  "door" | "floor" | "player" | "wall"
>;

// ---- state shared by several types of item ----

const baseState = <RoomItemId extends string>(
  jsonItem: JsonItemUnion,
  aabb: Aabb,
) => ({
  ...defaultBaseState<RoomItemId>(),
  box: boxWithSize(positionCentredInBlock(jsonItem), aabb),
});

/** for items that move under their own power, by their locomotion */
const locomotiveItemState = <RoomItemId extends string>({
  config,
}: JsonItemUnion<string, RoomItemId, LocomotiveItemType>) => ({
  ...defaultFreeItemState<RoomItemId>(),
  // walks under its own power:
  vels: { ...defaultFreeItemStateVels(), walking: originXyz },
  disabled: config.disabled ?? false,
  everEnabled: !config.disabled,
  timeOfLastDirectionChange: Number.NEGATIVE_INFINITY,
  durationOfTouch: 0,
  facing:
    "direction" in config ? unitVectors[config.direction] : unitVectors.towards,
});

/**
 * the initial in-play state for a json item
 */
export const itemInitialState = <
  RoomId extends string,
  RoomItemId extends string,
>(
  jsonItem: JsonItemUnion<RoomId, RoomItemId, StateBuiltJsonItemType>,
  /**
   * the item's collision dimensions, for its state box
   */
  aabb: Aabb,
): ItemState<StateBuiltJsonItemType, RoomId, RoomItemId> => {
  switch (jsonItem.type) {
    case "bubbles":
    case "floatingText":
    case "hushPuppy":
    case "spikes":
      return baseState(jsonItem, aabb) satisfies ItemState<
        "bubbles" | "floatingText" | "hushPuppy" | "spikes",
        RoomId,
        RoomItemId
      >;
    case "ball":
    case "slidingBlock":
    case "slidingDeadly":
      return {
        ...baseState(jsonItem, aabb),
        ...defaultFreeItemState<RoomItemId>(),
        // slides when pushed:
        vels: { ...defaultFreeItemStateVels(), sliding: originXyz },
      } satisfies ItemState<
        "ball" | "slidingBlock" | "slidingDeadly",
        RoomId,
        RoomItemId
      >;
    case "barrier":
      return {
        ...baseState(jsonItem, aabb),
        disappearing: jsonItem.config.disappearing ?? null,
      } satisfies ItemState<"barrier", RoomId, RoomItemId>;
    case "block":
      return {
        ...baseState(jsonItem, aabb),
        disappearing: jsonItem.config.disappearing ?? null,
      } satisfies ItemState<"block", RoomId, RoomItemId>;
    case "button":
      return {
        ...baseState(jsonItem, aabb),
        pressed: false,
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"button", RoomId, RoomItemId>;
    case "charles":
      return {
        ...baseState(jsonItem, aabb),
        ...defaultFreeItemState(),
        facing: unitVectors.towards,
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"charles", RoomId, RoomItemId>;
    case "conveyor":
      return {
        ...baseState(jsonItem, aabb),
        // conveyors copy their config into state (mutable by switches), with the
        // json direction name becoming a unit vector in-play:
        ...structuredClone(omit(jsonItem.config, "times")),
        direction: unitVectors[jsonItem.config.direction],
        disappearing: jsonItem.config.disappearing ?? null,
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"conveyor", RoomId, RoomItemId>;
    case "deadlyBlock":
    case "lamp":
      return {
        ...baseState(jsonItem, aabb),
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"deadlyBlock" | "lamp", RoomId, RoomItemId>;
    case "emitter":
      return {
        ...baseState(jsonItem, aabb),
        ...omit(
          jsonItem.config,
          "offset",
          "sound",
          "times",
          "whenPlayerInside",
        ),
        lastEmittedAtRoomTime:
          (jsonItem.config.delay ?? jsonItem.config.period) -
          jsonItem.config.period,
        quantityEmitted: 0,
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"emitter", RoomId, RoomItemId>;
    case "firedDoughnut":
      return {
        ...baseState(jsonItem, aabb),
        disappearing: { on: "touch" },
        vels: {
          fired: scaleXyz(
            unitVectors[jsonItem.config.direction],
            moveSpeedPixPerMs.firedDoughnut,
          ),
        },
      } satisfies ItemState<"firedDoughnut", RoomId, RoomItemId>;
    case "joystick":
      return {
        ...baseState(jsonItem, aabb),
        // config copied into state, so switches can change it at run-time:
        ...structuredClone(jsonItem.config),
        lastPushDirection: undefined,
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"joystick", RoomId, RoomItemId>;
    case "lift":
      return {
        ...baseState(jsonItem, aabb),
        // config copied into state, so switches can change it at run-time:
        ...structuredClone(jsonItem.config),
        direction: unitVectors[jsonItem.config.direction],
        vels: { lift: originXyz },
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"lift", RoomId, RoomItemId>;
    case "mirror":
      return {
        ...baseState(jsonItem, aabb),
        orientation: jsonItem.config.orientation,
        lastFlippedAtRoomTime: neverTime,
      } satisfies ItemState<"mirror", RoomId, RoomItemId>;
    case "bubbleRobot":
    case "computerBot":
    case "cyberman":
    case "dalek":
    case "elephant":
    case "elephantHead":
    case "emperor":
    case "emperorsGuardian":
    case "helicopterBug":
    case "homingBot":
    case "monkey":
    case "skiHead":
    case "turtle":
      return {
        ...baseState(jsonItem, aabb),
        ...locomotiveItemState(jsonItem),
        locomotion: jsonItem.config.locomotion,
        busyLickingDoughnutsOffFace: false,
      } satisfies ItemState<(typeof jsonItem)["type"], RoomId, RoomItemId>;
    case "moveableDeadly":
    case "portableBlock":
    case "pushableBlock":
    case "sceneryCrown":
    case "spring":
      return {
        ...baseState(jsonItem, aabb),
        ...defaultFreeItemState(),
      } satisfies ItemState<
        | "moveableDeadly"
        | "portableBlock"
        | "pushableBlock"
        | "sceneryCrown"
        | "spring",
        RoomId,
        RoomItemId
      >;
    case "movingPlatform":
      return {
        ...baseState(jsonItem, aabb),
        ...locomotiveItemState(jsonItem),
        locomotion: jsonItem.config.locomotion,
      } satisfies ItemState<"movingPlatform", RoomId, RoomItemId>;
    case "pickup":
      return {
        ...baseState(jsonItem, aabb),
        ...defaultFreeItemState(),
        // Heels can pick up Head's pickups (ie, doughnuts) - different from the
        // original but compatible since Heels never got to touch them
        disappearing: {
          on: "touch",
          byType:
            (
              jsonItem.config.gives === "bag" ||
              jsonItem.config.gives === "jumps"
            ) ?
              // only heels (or hoh) can pick up these pickups:
              ["heels", "headOverHeels"]
            : (
              jsonItem.config.gives === "doughnuts" ||
              jsonItem.config.gives === "hooter" ||
              jsonItem.config.gives === "fast"
            ) ?
              // only head (or hoh) can pick up these pickups:
              ["head", "headOverHeels"]
              // all others can be picked up by any playable character
            : ["head", "heels", "headOverHeels"],
        },
      } satisfies ItemState<"pickup", RoomId, RoomItemId>;
    case "portableTeleporter":
      return {
        ...baseState(jsonItem, aabb),
        ...defaultFreeItemState(),
        // config copied into state, so switches can change it at run-time:
        ...structuredClone(omit(jsonItem.config, "times")),
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"portableTeleporter", RoomId, RoomItemId>;
    case "sceneryPlayer":
      return {
        ...baseState(jsonItem, aabb),
        ...defaultFreeItemState(),
        visualFacingVector: unitVectors[jsonItem.config.direction],
      } satisfies ItemState<"sceneryPlayer", RoomId, RoomItemId>;
    case "switch":
      return {
        ...baseState(jsonItem, aabb),
        isOn: jsonItem.config.initiallyOn,
        lastToggledAtRoomTime: neverTime,
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"switch", RoomId, RoomItemId>;
    case "teleporter":
      return {
        ...baseState(jsonItem, aabb),
        // config copied into state, so switches can change it at run-time:
        ...structuredClone(omit(jsonItem.config, "times")),
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"teleporter", RoomId, RoomItemId>;
    case "timer":
      return {
        ...baseState(jsonItem, aabb),
        // config copied into state, so switches can change it at run-time:
        ...structuredClone(jsonItem.config),
        lastFiredAtRoomTime:
          (jsonItem.config.delay ?? jsonItem.config.period) -
          jsonItem.config.period,
        isOn: jsonItem.config.initiallyOn,
        disabled: jsonItem.config.disabled ?? false,
      } satisfies ItemState<"timer", RoomId, RoomItemId>;
    default:
      return jsonItem satisfies never;
  }
};
