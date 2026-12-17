/**
 * type equivalent of @see getTypeOrValue
 */
export type TypeOrValue<V> = V extends { type: infer Name } ? Name : V;

/**
 * Some types are type:'foo', but sometimes instead just 'foo' as the shorthand,
 * resolve it.
 */
export const getTypeOrValue = <
  Value extends { type: boolean | string } | boolean | string | undefined,
>(
  value: Value,
): TypeOrValue<Value> =>
  // ts can't check a value against a conditional type that is still generic:
  (typeof value === "object" ? value.type : value) as TypeOrValue<Value>;
