import { unitVectors } from "../../utils/vectors/unitVectors";
import { directionsXy4, scaleXyz } from "../../utils/vectors/vectors";
import type { ItemInPlay, ItemInPlayType } from "../itemInPlay/ItemInPlay";
import type { ItemState } from "../itemInPlay/ItemState";
import type { RoomState } from "../RoomState";
import {
  type DirectionalLocomotiveItemType,
  itemConfigEnumerableValuesTable,
} from "./itemConfigEnumerableValuesTable";
import type { JsonItemType } from "./JsonItem";
import type { MonsterItemType } from "./MonsterItemType";
import { otherOfPair } from "./otherOfPair";
import { booleanValues } from "./utilityJsonConfigTypes";

/**
 * the fields of the state of items of type T
 */
type StateField<T extends ItemInPlayType> = keyof ItemState<T, string, string> &
  string;

/**
 * a key a `controls` entry can give in place of its states, and what it does
 * to the entry's targets, of type T
 */
type Shorthand<
  T extends ItemInPlayType,
  Values extends readonly unknown[],
  Field extends StateField<T>,
> = {
  /**
   * the values the shorthand can take. Where the field it sets is also in
   * the targets' config, the first is what leaving it out of the config gives
   */
  values: Values;
  /**
   * the field of the targets' state it sets
   */
  field: Field;
  /**
   * the field's value each time a target's controller changes setting - the
   * target's own value for no change
   */
  nextValue: (
    item: ItemInPlay<T>,
    /**
     * whether the controller is turning on
     */
    controllerIsOn: boolean,
    /**
     * the value json gives the shorthand
     */
    value: Values[number],
    room: RoomState<string, string>,
  ) => ItemState<T, string, string>[Field];
};

/**
 * any shorthand
 */
export type UnknownShorthand = {
  values: readonly unknown[];
  field: string;
  nextValue: (
    item: never,
    controllerIsOn: boolean,
    value: never,
    room: RoomState<string, string>,
  ) => unknown;
};

/**
 * any shorthands
 */
export type UnknownShorthands = Readonly<Record<string, UnknownShorthand>>;

/**
 * shorthands that all apply to items of type T, each setting one of `Field`
 */
type Shorthands<
  T extends ItemInPlayType,
  Field extends StateField<T>,
> = Readonly<
  Record<
    string,
    {
      values: readonly unknown[];
      field: Field;
      nextValue: (
        item: ItemInPlay<T>,
        controllerIsOn: boolean,
        value: never,
        room: RoomState<string, string>,
      ) => unknown;
    }
  >
>;

/**
 * a shorthand for items of type T, its `nextValue` typed for their items, the
 * values it lists, and the field it sets
 */
const shorthand =
  <T extends ItemInPlayType>() =>
  <const Values extends readonly unknown[], const Field extends StateField<T>>(
    definition: Shorthand<T, Values, Field>,
  ) =>
    definition;

/**
 * what the `controls` of a switch, button or timer can change on items of one
 * type
 */
type SwitchModifiesRow<
  Field extends string,
  RowShorthands extends UnknownShorthands,
> = {
  /**
   * the fields of the targets' state that the `trueState` and `falseState` of
   * a `controls` entry can set. Those the state holds as vectors are set by
   * a direction's name
   */
  fields: readonly Field[];
  /**
   * keys a `controls` entry can give in place of its states
   */
  shorthands: RowShorthands;
  /**
   * the shorthand an item is given when it is first targeted. Where not
   * given, its `disabled`, or else its only shorthand
   */
  defaultShorthand?: keyof RowShorthands & string;
};

/**
 * a row of the table for items of type T, checked: its fields are of their
 * state, its shorthands apply to their items and set only its fields, and its
 * default shorthand is one of them
 */
const switchModifiesRow =
  <T extends ItemInPlayType>() =>
  <
    const Field extends StateField<T>,
    const RowShorthands extends Shorthands<T, Field>,
  >(
    row: SwitchModifiesRow<Field, RowShorthands>,
  ): SwitchModifiesRow<Field, RowShorthands> =>
    row;

/**
 * the monsters that don't face a direction a controller can turn them to
 */
type UndirectionalMonsterItemType = Exclude<
  MonsterItemType,
  DirectionalLocomotiveItemType
>;

/**
 * the item types that only a controller's `disabled` changes
 */
type DisabledOnlyItemType =
  "button" | "charles" | "deadlyBlock" | "lamp" | "timer";

/**
 * the item types that a controller can disable
 */
type DisableableItemType =
  | "conveyor"
  | "emitter"
  | "joystick"
  | "lift"
  | "switch"
  | "teleporter"
  | DirectionalLocomotiveItemType
  | DisabledOnlyItemType
  | UndirectionalMonsterItemType;

/**
 * the item types whose config lists what they can disappear on
 */
type ListedDisappearingItemType = "barrier" | "block" | "conveyor";

const disabledShorthand = {
  /**
   * the targets' disabled state for the on setting, and the opposite for the
   * off setting:
   *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
   *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
   */
  disabled: shorthand<DisableableItemType>()({
    values: booleanValues,
    field: "disabled",
    nextValue: (_item, controllerIsOn, isDisabledForOn) =>
      controllerIsOn === isDisabledForOn,
  }),
} as const;

const facingShorthand = {
  /**
   * the direction the targets face for the on setting; they face the opposite
   * direction for the off setting
   */
  facing: shorthand<DirectionalLocomotiveItemType>()({
    values: directionsXy4,
    field: "facing",
    nextValue: (_item, controllerIsOn, direction) =>
      controllerIsOn ?
        unitVectors[direction]
      : scaleXyz(unitVectors[direction], -1),
  }),
} as const;

const oppositeShorthand = {
  /**
   * the targets turn to face the opposite way every time their controller
   * changes setting
   */
  opposite: shorthand<DirectionalLocomotiveItemType>()({
    values: [true],
    field: "facing",
    nextValue: ({ state }) => scaleXyz(state.facing, -1),
  }),
} as const;

/**
 * the ways an item can go round
 */
const senses = ["clockwise", "anticlockwise"] as const;

const senseShorthand = {
  /**
   * the way round the targets go for the on setting, and the other way for
   * the off setting:
   *   "clockwise": {trueState: {locomotion: "clockwise"}, falseState: {locomotion: "anticlockwise"}},
   *   "anticlockwise": {trueState: {locomotion: "anticlockwise"}, falseState: {locomotion: "clockwise"}},
   */
  sense: shorthand<"turtle">()({
    values: senses,
    field: "locomotion",
    nextValue: (_turtle, controllerIsOn, senseForOn) =>
      controllerIsOn ? senseForOn : otherOfPair(senses, senseForOn),
  }),
} as const;

/**
 * what an item type's config lists it can disappear on
 */
type ListedDisappearing<T extends ListedDisappearingItemType> =
  (typeof itemConfigEnumerableValuesTable)[T]["disappearing"][1];

/**
 * the disappearing shorthand of an item type whose config lists what it can
 * disappear on
 */
const disappearingShorthandFor = <T extends ListedDisappearingItemType>(
  type: T,
) => {
  // the first way listed is to leave it out, which is null in the state:
  const [, listedDisappearing] =
    itemConfigEnumerableValuesTable[type].disappearing;
  const values: readonly [null, ListedDisappearing<T>] = [
    null,
    listedDisappearing,
  ];
  return {
    /**
     * the targets' disappearing state for the on setting, and the other for
     * the off setting:
     *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
     *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
     */
    disappearing: shorthand<ListedDisappearingItemType>()({
      values,
      field: "disappearing",
      nextValue: (_item, controllerIsOn, disappearingForOn) =>
        controllerIsOn ? disappearingForOn : (
          otherOfPair(values, disappearingForOn)
        ),
    }),
  } as const;
};

const rotatesShorthand = {
  /**
   * the way the mirror turns (90°, to its other orientation) every time
   * its controller changes setting
   */
  rotates: shorthand<"mirror">()({
    values: ["clockwise", "anticlockwise"],
    field: "flipDirection",
    nextValue: (_mirror, _controllerIsOn, rotation) => rotation,
  }),
} as const;

const gangShorthand = {
  /**
   * whether the targeted switches are on: as this switch is, or the
   * opposite. They change every time this switch does, and switch their
   * own targets in turn:
   *   true: {trueState: {isOn: true}, falseState: {isOn: false}},
   *   false: {trueState: {isOn: false}, falseState: {isOn: true}},
   *
   * for ganged switches - test on:
   *  * original/#penitentiary3
   *  * original/#moonbase13
   *  * sequel/turtle_dance
   */
  gang: shorthand<"switch">()({
    values: [true, false],
    field: "isOn",
    nextValue: (targetSwitch, controllerIsOn, isInStep) =>
      // disabled switches stay as they are:
      targetSwitch.state.disabled ?
        targetSwitch.state.isOn
      : controllerIsOn === isInStep,
  }),
} as const;

const flipShorthand = {
  /**
   * the targeted switches change to their other setting every time this switch
   * does, whichever they are at, and switch their own targets in turn
   */
  flip: shorthand<"switch">()({
    values: [true],
    field: "isOn",
    // disabled switches stay as they are:
    nextValue: ({ state: { disabled, isOn } }) => (disabled ? isOn : !isOn),
  }),
} as const;

const reversesShorthand = {
  /**
   * true means the on setting reverses the conveyor (opposite of config direction),
   * false means the off setting reverses it.
   * "reverse" = set direction to the opposite of the item's config.direction.
   */
  reverses: shorthand<"conveyor">()({
    values: booleanValues,
    field: "direction",
    nextValue: (conveyor, controllerIsOn, reversesForOn) =>
      controllerIsOn === reversesForOn ?
        scaleXyz(conveyor.config.direction, -1)
      : conveyor.config.direction,
  }),
} as const;

const disabledOnlySwitchModifiesRow = switchModifiesRow<DisabledOnlyItemType>()(
  {
    fields: ["disabled"],
    shorthands: disabledShorthand,
  },
);

const undirectionalMonsterSwitchModifiesRow =
  switchModifiesRow<UndirectionalMonsterItemType>()({
    fields: ["disabled", "locomotion"],
    shorthands: disabledShorthand,
  });

const directionalLocomotiveSwitchModifiesRow =
  switchModifiesRow<DirectionalLocomotiveItemType>()({
    fields: ["disabled", "facing", "locomotion"],
    shorthands: {
      ...disabledShorthand,
      ...facingShorthand,
      ...oppositeShorthand,
    },
  });

/**
 * what the `controls` of a switch, button or timer can change on items of the
 * type, checked against its items in play
 */
type SwitchModifiesRowOf<T extends ItemInPlayType> = {
  fields: readonly StateField<T>[];
  shorthands: Shorthands<T, StateField<T>>;
};

/**
 * per item type, what the `controls` of a switch, button or timer can change on
 * it. Switches are 'on rails' with a fairly restricted range of things they can
 * change for the sake of avoiding errors in the json, but this could be added
 * to as needed. Technically, the engine can change any property of an item's
 * state
 */
export const switchModifiesTable = {
  bubbleRobot: undirectionalMonsterSwitchModifiesRow,
  computerBot: directionalLocomotiveSwitchModifiesRow,
  cyberman: directionalLocomotiveSwitchModifiesRow,
  dalek: undirectionalMonsterSwitchModifiesRow,
  elephant: undirectionalMonsterSwitchModifiesRow,
  elephantHead: directionalLocomotiveSwitchModifiesRow,
  emperor: undirectionalMonsterSwitchModifiesRow,
  emperorsGuardian: undirectionalMonsterSwitchModifiesRow,
  helicopterBug: undirectionalMonsterSwitchModifiesRow,
  homingBot: undirectionalMonsterSwitchModifiesRow,
  monkey: directionalLocomotiveSwitchModifiesRow,
  skiHead: directionalLocomotiveSwitchModifiesRow,
  turtle: switchModifiesRow<"turtle">()({
    fields: directionalLocomotiveSwitchModifiesRow.fields,
    shorthands: {
      ...directionalLocomotiveSwitchModifiesRow.shorthands,
      ...senseShorthand,
    },
  }),
  movingPlatform: directionalLocomotiveSwitchModifiesRow,
  switch: switchModifiesRow<"switch">()({
    fields: ["disabled", "isOn"],
    shorthands: {
      ...disabledShorthand,
      ...gangShorthand,
      ...flipShorthand,
    },
    defaultShorthand: "gang",
  }),
  button: disabledOnlySwitchModifiesRow,
  timer: disabledOnlySwitchModifiesRow,
  block: switchModifiesRow<"block">()({
    fields: ["disappearing"],
    shorthands: disappearingShorthandFor("block"),
  }),
  barrier: switchModifiesRow<"barrier">()({
    fields: ["disappearing"],
    shorthands: disappearingShorthandFor("barrier"),
  }),
  charles: disabledOnlySwitchModifiesRow,
  conveyor: switchModifiesRow<"conveyor">()({
    fields: ["direction", "disabled", "disappearing"],
    shorthands: {
      ...disabledShorthand,
      ...disappearingShorthandFor("conveyor"),
      ...reversesShorthand,
    },
  }),
  deadlyBlock: disabledOnlySwitchModifiesRow,
  emitter: switchModifiesRow<"emitter">()({
    fields: ["disabled", "maximum", "period", "quantityEmitted"],
    shorthands: disabledShorthand,
  }),
  joystick: switchModifiesRow<"joystick">()({
    fields: ["controls", "disabled"],
    shorthands: disabledShorthand,
  }),
  lamp: disabledOnlySwitchModifiesRow,
  lift: switchModifiesRow<"lift">()({
    fields: ["bottom", "direction", "disabled", "top"],
    shorthands: disabledShorthand,
  }),
  mirror: switchModifiesRow<"mirror">()({
    fields: ["flipDirection"],
    shorthands: rotatesShorthand,
  }),
  teleporter: switchModifiesRow<"teleporter">()({
    fields: ["disabled", "toItemId", "toRoom"],
    shorthands: disabledShorthand,
  }),
} as const satisfies {
  [T in JsonItemType & ItemInPlayType]?: SwitchModifiesRowOf<T>;
};
