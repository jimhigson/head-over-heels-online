import type { Simplify, UnknownRecord } from "type-fest";

import { entries, keys } from "../../utils/entries";
import { isObject } from "../../utils/isObject";

/**
 * the values each of a config's fields allows, as run-time lists
 */
export type ConfigEnumerableValues = {
  readonly [field: string]: readonly unknown[];
};

/**
 * stands in a listed value for any number
 */
export const numberPlaceholder = "$number";
export type NumberPlaceholder = typeof numberPlaceholder;

/**
 * whether a listed value allows a config value
 */
export const listedValueAllows = (
  listedValue: unknown,
  value: unknown,
): boolean => {
  if (listedValue === numberPlaceholder) {
    return typeof value === "number";
  }
  if (!isObject(listedValue) || !isObject(value)) {
    return listedValue === value;
  }
  const listedFields: UnknownRecord = listedValue;
  const valueFields: UnknownRecord = value;
  return (
    // an object form allows no fields it doesn't list:
    keys(valueFields).every((field) => field in listedFields) &&
    entries(listedFields).every(
      ([field, listedField]) =>
        // an object form may leave out its placeholders' numbers:
        (listedField === numberPlaceholder &&
          valueFields[field] === undefined) ||
        listedValueAllows(listedField, valueFields[field]),
    )
  );
};

/**
 * `T` as a list of allowed values gives it: each number is `NumberPlaceholder`
 */
export type WithPlaceholderNumbers<T> =
  T extends number ? NumberPlaceholder
  : T extends object ?
    // homomorphic, so arrays and tuples map to arrays and tuples:
    { readonly [K in keyof T]: WithPlaceholderNumbers<T[K]> }
  : T;

/**
 * a listed value as config json holds it: each `NumberPlaceholder` is a
 * number, which an object form may leave out
 */
export type WithoutPlaceholders<Value> =
  Value extends NumberPlaceholder ? number
  : Value extends object ?
    // a mapped type can't make only some keys optional, so the fields are
    // mapped in two halves, joined into one object type by Simplify:
    Simplify<
      {
        // fields with a listed value, required. `as never` drops a key:
        -readonly [
          K in keyof Value as Value[K] extends NumberPlaceholder ? never : K
        ]: WithoutPlaceholders<Value[K]>;
      } & {
        // placeholder fields, an optional number:
        -readonly [
          K in keyof Value as Value[K] extends NumberPlaceholder ? K : never
        ]?: number;
      }
    >
  : Value;

/**
 * the config type that `V` gives the values of. A field that allows
 * `undefined` may be left out
 */
export type ConfigFromEnumerableValues<V extends ConfigEnumerableValues> =
  // a mapped type can't make only some keys optional, so the fields are
  // mapped in two halves, joined into one object type by Simplify.
  // `-readonly` because the lists are read-only but config json is writable.
  // `undefined` is not a value to write: it allows the field to be left out:
  Simplify<
    {
      // fields whose list lacks `undefined` are required. `as never` drops a key:
      -readonly [
        K in keyof V as undefined extends V[K][number] ? never : K
      ]: WithoutPlaceholders<V[K][number]>;
    } & {
      // fields whose list has `undefined` are optional:
      -readonly [
        K in keyof V as undefined extends V[K][number] ? K : never
      ]?: WithoutPlaceholders<V[K][number]>;
    }
  >;
