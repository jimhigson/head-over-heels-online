import { directionsXy4 } from "../../utils/vectors/vectors";
import type { ItemInPlayType } from "../itemInPlay/ItemInPlay";
import type { ItemState } from "../itemInPlay/ItemState";
import type { ItemTypeWithDisappearingState } from "../itemInPlay/ItemTypeWithDisappearingState";
import type { DirectionalLocomotiveItemType } from "./itemConfigEnumerableValuesTable";
import type { JsonItemType } from "./JsonItem";
import type { MonsterItemType } from "./MonsterItemType";
import { booleanValues } from "./utilityJsonConfigTypes";

/**
 * the fields of the state of items of type T
 */
type StateField<T extends ItemInPlayType> = keyof ItemState<T, string, string> &
  string;

/**
 * a key a `controls` entry can give in place of its states. What it does to the
 * entry's targets, of type T, is up to their behaviour's `onControlledByOtherItem`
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
};

/**
 * any shorthand
 */
export type UnknownShorthand = {
  values: readonly unknown[];
  field: string;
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
    }
  >
>;

/**
 * a shorthand for items of type T, checked: the field it sets is of their state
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
 * state, its shorthands set only its fields, and its default shorthand is one
 * of them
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
  }),
} as const;

const directionShorthand = {
  /**
   * the direction the targets face for the on setting; they face the opposite
   * direction for the off setting
   */
  direction: shorthand<DirectionalLocomotiveItemType>()({
    values: directionsXy4,
    field: "direction",
  }),
} as const;

const oppositeShorthand = {
  /**
   * the targets turn to face the opposite way every time their controller
   * changes setting
   */
  opposite: shorthand<DirectionalLocomotiveItemType>()({
    values: [true],
    field: "direction",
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
  }),
} as const;

const disappearingShorthand = {
  /**
   * whether the targets disappear for the on setting, and the opposite for
   * the off setting:
   *   true: {trueState: {disappearing: true}, falseState: {disappearing: false}},
   *   false: {trueState: {disappearing: false}, falseState: {disappearing: true}},
   */
  disappearing: shorthand<ItemTypeWithDisappearingState>()({
    values: booleanValues,
    field: "disappearing",
  }),
} as const;

const rotatesShorthand = {
  /**
   * the way the mirror turns (90°, to its other orientation) every time
   * its controller changes setting
   */
  rotates: shorthand<"mirror">()({
    values: ["clockwise", "anticlockwise"],
    field: "rotates",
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
    fields: ["disabled", "direction", "locomotion"],
    shorthands: {
      ...disabledShorthand,
      ...directionShorthand,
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
    shorthands: disappearingShorthand,
  }),
  barrier: switchModifiesRow<"barrier">()({
    fields: ["disappearing"],
    shorthands: disappearingShorthand,
  }),
  charles: disabledOnlySwitchModifiesRow,
  conveyor: switchModifiesRow<"conveyor">()({
    fields: ["direction", "disabled", "disappearing"],
    shorthands: {
      ...disabledShorthand,
      ...disappearingShorthand,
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
    fields: ["rotates"],
    shorthands: rotatesShorthand,
  }),
  teleporter: switchModifiesRow<"teleporter">()({
    fields: ["disabled", "toItemId", "toRoom"],
    shorthands: disabledShorthand,
  }),
} as const satisfies {
  [T in JsonItemType & ItemInPlayType]?: SwitchModifiesRowOf<T>;
};
