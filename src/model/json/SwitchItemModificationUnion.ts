import type { Simplify } from "type-fest";

import type { DirectionXyz8, Xyz } from "../../utils/vectors/vectors";
import type { ItemState } from "../itemInPlay/ItemState";
import type { WithoutPlaceholders } from "./ConfigFromEnumerableValues";
import type { JsonItemConfig } from "./JsonItem";
import type { switchModifiesTable } from "./switchModifiesTable";

type ChangeableFields = typeof switchModifiesTable;

/**
 * the item types a switch, button or timer can change
 */
export type SwitchChangeableItemType = keyof ChangeableFields;

/**
 * the fields of the targets' state a `trueState` or `falseState` can set
 */
type ChangeableState<
  T extends SwitchChangeableItemType,
  RoomId extends string,
  RoomItemId extends string,
> = Pick<
  ItemState<T, RoomId, RoomItemId>,
  ChangeableFields[T]["fields"][number] & keyof ItemState<T, RoomId, RoomItemId>
>;

// which fields are vectors, and their directions' names, don't depend on the
// room ids, so are read with any:
type StateOfAnyRoom<T extends SwitchChangeableItemType> = ItemState<
  T,
  string,
  string
>;
type ConfigOfAnyRoom<T extends SwitchChangeableItemType> = JsonItemConfig<
  T,
  string,
  string
>;

/**
 * a value a setting gives a state field. A vector is a direction's name: one
 * of the config's for the same field where it has one
 */
type SettingValue<T extends SwitchChangeableItemType, Field, StateValue> =
  StateOfAnyRoom<T>[Field & keyof StateOfAnyRoom<T>] extends Xyz ?
    Field extends keyof ConfigOfAnyRoom<T> ?
      NonNullable<ConfigOfAnyRoom<T>[Field]>
    : DirectionXyz8
  : StateValue;

/**
 * what a `trueState` or `falseState` gives its targets' state
 */
type SettingState<
  T extends SwitchChangeableItemType,
  RoomId extends string,
  RoomItemId extends string,
> = {
  [Field in keyof ChangeableState<T, RoomId, RoomItemId>]?: SettingValue<
    T,
    Field,
    ChangeableState<T, RoomId, RoomItemId>[Field]
  >;
};

/**
 * the shorthands a `controls` entry targeting the item type can give, each of
 * which can be left out
 */
type Shorthands<T extends SwitchChangeableItemType> = {
  -readonly [Name in keyof ChangeableFields[T]["shorthands"]]?: ShorthandValue<
    ChangeableFields[T]["shorthands"][Name]
  >;
};

/**
 * a value json can give a shorthand: one it lists
 */
type ShorthandValue<Shorthand> =
  Shorthand extends { values: readonly (infer Value)[] } ?
    WithoutPlaceholders<Value>
  : never;

/**
 * a `controls` entry of a switch, button or timer: how it changes the items it
 * targets, derived from `switchModifiesTable`
 */
export type SwitchItemModificationUnion<
  RoomId extends string,
  RoomItemId extends string,
> = {
  [T in SwitchChangeableItemType]: Simplify<
    {
      expectType: T;
      itemIds?: RoomItemId[];
      trueState?: SettingState<T, RoomId, RoomItemId>;
      falseState?: SettingState<T, RoomId, RoomItemId>;
    } & Shorthands<T>
  >;
}[SwitchChangeableItemType];

/**
 * a `controls` entry that changes items of type T
 */
export type SwitchItemModification<
  T extends SwitchChangeableItemType,
  RoomId extends string,
  RoomItemId extends string,
> = Extract<SwitchItemModificationUnion<RoomId, RoomItemId>, { expectType: T }>;
