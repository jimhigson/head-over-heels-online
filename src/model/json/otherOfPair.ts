/**
 * the other one of a pair of values, eg "anticlockwise" when given "clockwise"
 */
export function otherOfPair<Value extends number | string>(
  pair: readonly [Value, Value],
  value: NoInfer<Value>,
): Value;
/**
 * the other one of null and an object. Null has to come first in the pair,
 * since only the first is compared, and objects that look alike aren't `===`
 */
export function otherOfPair<Value extends object>(
  pair: readonly [null, Value],
  value: NoInfer<Value> | null,
): null | Value;
export function otherOfPair(
  [first, second]: readonly [unknown, unknown],
  value: unknown,
): unknown {
  return value === first ? second : first;
}
