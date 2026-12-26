/**
 * each value of a tuple, keyed to its literal index in it
 */
export type IndexesByValue<Tuple extends readonly PropertyKey[]> = {
  [Index in keyof Tuple & `${number}` as Tuple[Index]]: Index extends (
    `${infer IndexNumber extends number}`
  ) ?
    IndexNumber
  : never;
};

/**
 * each value of a tuple, keyed to its index in it - for a const tuple of
 * distinct values, typed with each value's literal index
 */
export const indexesByValue = <const Tuple extends readonly PropertyKey[]>(
  tuple: Tuple,
): IndexesByValue<Tuple> =>
  // fromEntries loses the literal pairs; each value maps to its own index:
  Object.fromEntries(
    tuple.map((value, index) => [value, index]),
  ) as IndexesByValue<Tuple>;
