/**
 * the other one of a pair of values, eg "anticlockwise" when given "clockwise"
 */
export const otherOfPair = <Value extends number | string>(
  [first, second]: readonly [Value, Value],
  value: NoInfer<Value>,
): Value => (value === first ? second : first);
