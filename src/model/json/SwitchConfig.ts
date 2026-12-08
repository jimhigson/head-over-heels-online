import type { DistributedPick, SetRequired } from "type-fest";

import type { UserSettingsBooleanPaths } from "../../store/slices/userSettings/userSettingsSlice";
import type { Subset } from "../../utils/Subset";
import { directionsXy4, type DirectionXy4 } from "../../utils/vectors/vectors";
import type { ItemState } from "../itemInPlay/ItemState";
import type { ItemStateMap } from "../itemInPlay/ItemStateMap";
import type { JsonItemType } from "./JsonItem";

const booleanValues = [true, false] as const;

/**
 * the ways a mirror can turn (90°, to its other orientation)
 */
export const mirrorRotations = ["anticlockwise", "clockwise"] as const;

// switches are 'on rails' with a fairly restricted range of things they can change for the sake of avoiding
// errors in the json but this could be added to as needed. Technically, the engine can change any property
// of an item's state if it ignores these types

/**
 * for each type of item that switches, buttons and timers can modify, the
 * shorthands their `modifies` entries for it can use, and the values each can
 * take. The entries' types are derived from this
 */
export const switchTargetShorthandValues = {
  // ganged switches:
  // test on:
  //    * original/#blacktooth6
  //    * sequel/turtle_dance
  monster: {
    /**
     * true is a shorthand for monsters that are activated by default:
     *   {trueState: {activated: true, everActivated:true}, falseState: {activated:false}},
     * false is shorthand for monsters that are deactivated by default:
     *   {trueState: {activated: false}, falseState: {activated: true, everActivated:true}},
     */
    activates: booleanValues,
    /**
     * shortcut - gives this direction for the on state and the opposite direction for the off state
     */
    switchedDirection: directionsXy4,
  },
  movingPlatform: {
    /**
     * true is a shorthand for platforms that are activated by default:
     *   {trueState: {activated: true, everActivated:true}, falseState: {activated:false}},
     * false is shorthand for platforms that are deactivated by default:
     *   {trueState: {activated: false}, falseState: {activated: true, everActivated:true}},
     */
    activates: booleanValues,
  },
  // ganged switches:
  // test on:
  //    * original/#penitentiary3
  //    * original/#moonbase13
  //    * sequel/turtle_dance
  switch: {
    /**
     * this switch will flip the other switch when it is flipped
     */
    flip: [true],
    /**
     * true is a shorthand for disabling in the on setting:
     *   {trueState: {disabled: true}, falseState: {disabled: false}},
     * false is a shorthand for disabling in the off setting:
     *   {trueState: {disabled: false}, falseState: {disabled: true}},
     */
    disables: booleanValues,
  },
  button: {
    /**
     * true is a shorthand for disabling in the on setting:
     *   {trueState: {disabled: true}, falseState: {disabled: false}},
     * false is a shorthand for disabling in the off setting:
     *   {trueState: {disabled: false}, falseState: {disabled: true}},
     */
    disables: booleanValues,
  },
  timer: {
    /**
     * true is a shorthand for disabling in the on setting:
     *   {trueState: {disabled: true}, falseState: {disabled: false}},
     * false is a shorthand for disabling in the off setting:
     *   {trueState: {disabled: false}, falseState: {disabled: true}},
     */
    disables: booleanValues,
  },
  block: {
    /**
     * if true, equivalent to the on state not disappearing, the off state disappearing on stand
     * if false, equivalent to the on state disappearing on stand, the off state not disappearing
     */
    makesStable: booleanValues,
  },
  charles: {
    /**
     * true is a shorthand for charles bots that are activated by default:
     *   {trueState: {activated: true}, falseState: {activated: false}},
     * false is shorthand for charles bots that are deactivated by default:
     *   {trueState: {activated: false}, falseState: {activated: true}},
     */
    activates: booleanValues,
  },
  conveyor: {
    /**
     * true is a shorthand for conveyors that the switch enables
     *   {trueState: {disabled: false}, falseState: {disabled: true}},
     * false is a shorthand for conveyors that the switch disables
     *   {trueState: {disabled: true}, falseState: {disabled: false}},
     */
    activates: booleanValues,
    /**
     * true means the on setting reverses the conveyor (opposite of config direction),
     * false means the off setting reverses it.
     * "reverse" = set direction to the opposite of the item's config.direction.
     */
    reverses: booleanValues,
  },
  deadlyBlock: {
    /**
     * true is a shorthand for deadly blocks that start disabled:
     *   {trueState: {disabled: true}, falseState: {disabled: false}},
     * false is a shorthand for deadly blocks that start enabled:
     *   {trueState: {disabled: false}, falseState: {disabled: true}},
     */
    disables: booleanValues,
  },
  emitter: {},
  joystick: {},
  lamp: {
    /**
     * true is a shorthand for lamps that start activated (shining):
     *   {trueState: {activated: true}, falseState: {activated: false}},
     * false is shorthand for lamps that start deactivated:
     *   {trueState: {activated: false}, falseState: {activated: true}},
     */
    activates: booleanValues,
  },
  lift: {},
  mirror: {
    /**
     * the way the mirror turns (90°, to its other orientation) every time
     * its controller changes setting
     */
    rotates: mirrorRotations,
  },
  teleporter: {
    /**
     * true is a shorthand for disabling in the on setting:
     *   {trueState: {disabled: true}, falseState: {disabled: false}},
     * false is a shorthand for disabling in the off setting:
     *   {trueState: {disabled: false}, falseState: {disabled: true}},
     */
    disables: booleanValues,
  },
} as const satisfies {
  [T in JsonItemType]?: { [shorthand: string]: readonly (boolean | string)[] };
};

/**
 * the types of item switches, buttons and timers can modify
 */
export type SwitchTargetType = keyof typeof switchTargetShorthandValues;

type ShorthandValuesOfType<T extends SwitchTargetType> =
  (typeof switchTargetShorthandValues)[T];

/**
 * the shorthands a `modifies` entry for items of the type can give
 */
export type SwitchTargetShorthands<T extends SwitchTargetType> = {
  -readonly [
    K in keyof ShorthandValuesOfType<T>
  ]?: ShorthandValuesOfType<T>[K] extends readonly (infer Value)[] ? Value
  : never;
};

/**
 * the shorthands a `modifies` entry for items of the type must give
 */
type RequiredSwitchTargetShorthands = {
  mirror: "rotates";
};

type SwitchTargetEntryShorthands<T extends SwitchTargetType> =
  T extends keyof RequiredSwitchTargetShorthands ?
    SetRequired<SwitchTargetShorthands<T>, RequiredSwitchTargetShorthands[T]>
  : SwitchTargetShorthands<T>;

/**
 * the state a `modifies` entry for items of the type can give them, for each
 * setting
 */
export type SwitchTargetStateMap<
  RoomId extends string,
  RoomItemId extends string,
> = {
  monster: Partial<
    DistributedPick<
      ItemState<"monster", RoomId, RoomItemId>,
      "activated" | "disappearing" | "everActivated" | "expires"
    >
  >;
  movingPlatform: Partial<
    DistributedPick<
      ItemState<"movingPlatform", RoomId, RoomItemId>,
      "activated" | "disappearing" | "everActivated" | "expires"
    >
  >;
  switch: Partial<Pick<ItemStateMap<RoomId, RoomItemId>["switch"], "disabled">>;
  button: Partial<Pick<ItemStateMap<RoomId, RoomItemId>["button"], "disabled">>;
  timer: Partial<Pick<ItemStateMap<RoomId, RoomItemId>["timer"], "disabled">>;
  block: Subset<
    Partial<ItemState<"block", RoomId, RoomItemId>>,
    {
      // currently, we only have the ability to totally turn on/off disappearing when touched by anything,
      // (in the ts types) for #blacktooth6. Not ability to change what triggers the disappearing etc
      disappearing?: { on: "stand" } | null;
    }
  >;
  charles: Partial<
    Pick<ItemStateMap<RoomId, RoomItemId>["charles"], "activated">
  >;
  conveyor: {
    disabled?: boolean;
    // the json patch names the direction; it becomes a unit vector when
    // applied to the in-play state (see getNewState):
    direction?: DirectionXy4;
    disappearing?: { on: "stand" } | null;
  };
  deadlyBlock: Partial<
    Pick<ItemState<"deadlyBlock", RoomId, RoomItemId>, "disabled">
  >;
  emitter: Partial<ItemStateMap<RoomId, RoomItemId>["emitter"]>;
  joystick: Partial<
    Pick<ItemStateMap<RoomId, RoomItemId>["joystick"], "controls">
  >;
  lamp: Partial<Pick<ItemStateMap<RoomId, RoomItemId>["lamp"], "activated">>;
  lift: Partial<ItemStateMap<RoomId, RoomItemId>["lift"]>;
  teleporter: Partial<
    Pick<ItemStateMap<RoomId, RoomItemId>["teleporter"], "toItemId" | "toRoom">
  >;
};

type SwitchTargetStates<
  T extends SwitchTargetType,
  RoomId extends string,
  RoomItemId extends string,
> =
  T extends keyof SwitchTargetStateMap<RoomId, RoomItemId> ?
    {
      /**
       * the state the targets take when the controller is on
       */
      trueState?: SwitchTargetStateMap<RoomId, RoomItemId>[T];
      /**
       * the state the targets take when the controller is off
       */
      falseState?: SwitchTargetStateMap<RoomId, RoomItemId>[T];
    }
  : unknown;

/**
 * one of a controller's `modifies` entries: what it does to items of one type
 */
export type SwitchTargetModification<
  T extends SwitchTargetType,
  RoomId extends string,
  RoomItemId extends string,
> = {
  expectType: T;
  /**
   * the items modified - every item of the type in the room if not given
   */
  targets?: RoomItemId[];
} & SwitchTargetEntryShorthands<T> &
  SwitchTargetStates<T, RoomId, RoomItemId>;

export type SwitchItemModificationUnion<
  RoomId extends string,
  RoomItemId extends string,
> = {
  [T in SwitchTargetType]: SwitchTargetModification<T, RoomId, RoomItemId>;
}[SwitchTargetType];

export type SwitchInRoomConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = {
  /**
   * this switch targets items in the room. This is the default, so
   * also used if undefined
   */
  type?: "in-room" | undefined;
  // list of all items (de)activated by this switch
  modifies: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
};

type SwitchConfigForUserSettings = {
  /** this switch targets the redux store */
  type: "in-store";
  // special case for switches that read from and dispatch to the store:
  path: Subset<UserSettingsBooleanPaths, "displaySettings.crtFilter">;
};

export type SwitchConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = {
  initiallyOn: boolean;
  /** disabled switches can't be toggled until a controller enables them */
  disabled?: boolean;
} & (
  | SwitchConfigForUserSettings
  | SwitchInRoomConfig<
      RoomId,
      /** ids of items in this room */
      RoomItemId
    >
);

type StoreActionName = "nextSpritesheetName";

type ButtonConfigForUserSettings = {
  type: "in-store";
  action: StoreActionName;
};

type ButtonInRoomConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = {
  /**
   * this button targets items in the room. This is the default, so
   * also used if undefined
   */
  type?: "in-room" | undefined;
  modifies: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
};

export type ButtonConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = {
  /** disabled buttons can't be pressed until a controller enables them */
  disabled?: boolean;
} & (
  | ButtonConfigForUserSettings
  | ButtonInRoomConfig<
      RoomId,
      /** ids of items in this room */
      RoomItemId
    >
);
