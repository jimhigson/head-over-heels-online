import type { DistributedPick } from "type-fest";

import type { UserSettingsBooleanPaths } from "../../store/slices/userSettings/userSettingsSlice";
import type { Subset } from "../../utils/Subset";
import type { DirectionXy4 } from "../../utils/vectors/vectors";
import type { ItemState } from "../itemInPlay/ItemState";
import type { ItemStateMap } from "../itemInPlay/ItemStateMap";
import type {
  DirectionalItemType,
  ItemConfigFromEnumerableValues,
  LocomotiveItemType,
} from "./itemConfigEnumerableValues";
import type { JsonItemConfig } from "./JsonItem";

/**
 * the self-moving item types whose config gives a direction, so a controller can turn them
 */
export type DirectionalLocomotiveItemType = Extract<
  LocomotiveItemType,
  DirectionalItemType
>;

type LocomotiveItemModification<
  RoomId extends string,
  RoomItemId extends string,
  T extends LocomotiveItemType,
> = {
  expectType: T;
  itemIds?: RoomItemId[];
  /**
   * shorthand for monsters/platforms disabled in the on setting and enabled in the off
   * setting, or the reverse:
   *   true: {trueState: {disabled: true}, falseState: {disabled: false, everEnabled: true}},
   *   false: {trueState: {disabled: false, everEnabled: true}, falseState: {disabled: true}},
   */
  disabled?: boolean;
  trueState?: Partial<
    DistributedPick<
      ItemState<T, RoomId, RoomItemId>,
      "disabled" | "disappearing" | "everEnabled" | "expires"
    >
  >;
  falseState?: Partial<
    DistributedPick<
      ItemState<T, RoomId, RoomItemId>,
      "disabled" | "disappearing" | "everEnabled" | "expires"
    >
  >;
};

type DirectionalLocomotiveItemModification<
  RoomId extends string,
  RoomItemId extends string,
> = LocomotiveItemModification<
  RoomId,
  RoomItemId,
  DirectionalLocomotiveItemType
> & {
  /**
   * shorthand for facing this direction in the on setting and the opposite
   * direction in the off setting
   */
  facing?: DirectionXy4;
};

type NonDirectionalLocomotiveItemModification<
  RoomId extends string,
  RoomItemId extends string,
> = LocomotiveItemModification<
  RoomId,
  RoomItemId,
  Exclude<LocomotiveItemType, DirectionalLocomotiveItemType>
>;

// switches are 'on rails' with a fairly restricted range of things they can change for the sake of avoiding
// errors in the json but this could be added to as needed. Technically, the engine can change any property
// of an item's state if it ignores these types
export type SwitchItemModificationUnion<
  RoomId extends string,
  RoomItemId extends string,
> =
  | DirectionalLocomotiveItemModification<RoomId, RoomItemId>
  | NonDirectionalLocomotiveItemModification<RoomId, RoomItemId>
  // turning off disappearing blocks:
  | {
      // ganged switches:
      // test on:
      //    * original/#penitentiary3
      //    * original/#moonbase13
      //    * sequel/turtle_dance
      expectType: "switch";
      itemIds?: RoomItemId[];
      /** this switch will flip the other switch when it is flipped */
      flip: true;
    }
  | {
      expectType: "block";
      itemIds?: RoomItemId[];
      /**
       * if true, equivalent to the on state not disappearing, the off state disappearing on stand
       * if false, equivalent to the on state disappearing on stand, the off state not disappearing
       */
      makesStable: boolean;
    }
  | {
      expectType: "block";
      itemIds?: RoomItemId[];
      trueState: Subset<
        Partial<ItemState<"block", RoomId, RoomItemId>>,
        {
          disappearing?: {
            // currently, we only have the ability to totally turn on/off disappearing when touched by anything,
            // (in the ts types) for #blacktooth6. Not ability to change what triggers the disappearing etc
            on: "stand";
          };
        }
      >;
      falseState: Subset<
        Partial<ItemState<"block", RoomId, RoomItemId>>,
        {
          disappearing?: null;
        }
      >;
    }
  | {
      expectType: "button" | "switch" | "timer";
      itemIds?: RoomItemId[];
      /**
       * shorthand for the controllers disabled in the on setting and enabled in the off
       * setting, or the reverse:
       *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
       *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
       */
      disabled?: boolean;
      trueState?: Partial<
        Pick<ItemStateMap<RoomId, RoomItemId>["switch"], "disabled">
      >;
      falseState?: Partial<
        Pick<ItemStateMap<RoomId, RoomItemId>["switch"], "disabled">
      >;
    }
  | {
      expectType: "charles";
      itemIds?: RoomItemId[];
      /**
       * shorthand for charles bots disabled in the on setting and enabled in the off
       * setting, or the reverse:
       *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
       *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
       */
      disabled?: boolean;
      trueState?: Partial<
        Pick<ItemStateMap<RoomId, RoomItemId>["charles"], "disabled">
      >;
      falseState?: Partial<
        Pick<ItemStateMap<RoomId, RoomItemId>["charles"], "disabled">
      >;
    }
  | {
      expectType: "conveyor";
      itemIds?: RoomItemId[];
      /**
       * shorthand for conveyors disabled in the on setting and enabled in the off
       * setting, or the reverse:
       *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
       *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
       */
      disabled?: boolean;
      /**
       * true means the on setting reverses the conveyor (opposite of config direction),
       * false means the off setting reverses it.
       * "reverse" = set direction to the opposite of the item's config.direction.
       */
      reverses?: boolean;
      // the json patch names the direction; it becomes a unit vector when
      // applied to the in-play state (see getNewState):
      trueState?: {
        disabled?: boolean;
        direction?: DirectionXy4;
        disappearing?: {
          on: "stand";
        } | null;
      };
      falseState?: {
        disabled?: boolean;
        direction?: DirectionXy4;
        disappearing?: {
          on: "stand";
        } | null;
      };
    }
  | {
      expectType: "deadlyBlock";
      itemIds?: RoomItemId[];
      /**
       * shorthand for deadly blocks disabled in the on setting and enabled in the off
       * setting, or the reverse:
       *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
       *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
       */
      disabled?: boolean;
      trueState?: Partial<
        Pick<ItemState<"deadlyBlock", RoomId, RoomItemId>, "disabled">
      >;
      falseState?: Partial<
        Pick<ItemState<"deadlyBlock", RoomId, RoomItemId>, "disabled">
      >;
    }
  | {
      expectType: "emitter";
      itemIds?: RoomItemId[];
      /**
       * shorthand for emitters disabled in the on setting and enabled in the off
       * setting, or the reverse:
       *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
       *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
       */
      disabled?: boolean;
      trueState?: Partial<ItemStateMap<RoomId, RoomItemId>["emitter"]>;
      falseState?: Partial<ItemStateMap<RoomId, RoomItemId>["emitter"]>;
    }
  | {
      expectType: "joystick";
      itemIds?: RoomItemId[];
      /**
       * shorthand for joysticks disabled in the on setting and enabled in the off
       * setting, or the reverse:
       *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
       *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
       */
      disabled?: boolean;
      trueState?: Partial<
        Pick<
          ItemStateMap<RoomId, RoomItemId>["joystick"],
          "controls" | "disabled"
        >
      >;
      falseState?: Partial<
        Pick<
          ItemStateMap<RoomId, RoomItemId>["joystick"],
          "controls" | "disabled"
        >
      >;
    }
  | {
      expectType: "lamp";
      itemIds?: RoomItemId[];
      /**
       * shorthand for lamps disabled in the on setting and enabled in the off
       * setting, or the reverse:
       *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
       *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
       */
      disabled?: boolean;
      trueState?: Partial<
        Pick<ItemStateMap<RoomId, RoomItemId>["lamp"], "disabled">
      >;
      falseState?: Partial<
        Pick<ItemStateMap<RoomId, RoomItemId>["lamp"], "disabled">
      >;
    }
  | {
      expectType: "lift";
      itemIds?: RoomItemId[];
      /**
       * shorthand for lifts disabled in the on setting and enabled in the off
       * setting, or the reverse:
       *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
       *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
       */
      disabled?: boolean;
      // the json patch names the direction; it becomes a unit vector when
      // applied to the in-play state:
      trueState?: Partial<JsonItemConfig<"lift", RoomId, RoomItemId>>;
      falseState?: Partial<JsonItemConfig<"lift", RoomId, RoomItemId>>;
    }
  | {
      expectType: "mirror";
      itemIds?: RoomItemId[];
      /**
       * the way the mirror turns (90°, to its other orientation) every time
       * its controller changes setting
       */
      rotates: "anticlockwise" | "clockwise";
    }
  | {
      expectType: "teleporter";
      itemIds?: RoomItemId[];
      trueState: Subset<
        Partial<ItemStateMap<RoomId, RoomItemId>["teleporter"]>,
        {
          toRoom: RoomId;
          toItem: RoomItemId;
        }
      >;
      falseState: Subset<
        Partial<ItemStateMap<RoomId, RoomItemId>["teleporter"]>,
        {
          toRoom: RoomId;
          toItem: RoomItemId;
        }
      >;
    };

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
  controls: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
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
> = ItemConfigFromEnumerableValues<"switch"> &
  (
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
  controls: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
};

export type ButtonConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = ItemConfigFromEnumerableValues<"button"> &
  (
    | ButtonConfigForUserSettings
    | ButtonInRoomConfig<
        RoomId,
        /** ids of items in this room */
        RoomItemId
      >
  );
