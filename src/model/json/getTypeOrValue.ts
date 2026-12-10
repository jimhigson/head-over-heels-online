/**
 * type equivalent of @see getTypeOrValue
 */
export type TypeOrValue<V> = V extends { type: infer Name } ? Name : V;

/**
 * For a type that can be a primitive or a type-tagged object, get the primitive
 * or the object's type
 */
export const getTypeOrValue = <
  Value extends { type: boolean | string } | boolean | string | undefined,
>(
  value: Value,
): TypeOrValue<Value> =>
  // ts can't check a value against a conditional type that is still generic:
  (typeof value === "object" ? value.type : value) as TypeOrValue<Value>;
