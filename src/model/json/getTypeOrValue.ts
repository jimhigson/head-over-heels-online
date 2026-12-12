/**
 * type equivalent of @see getTypeOrValue
 */
export type TypeOrValue<V> = V extends { type: infer Name } ? Name : V;

/**
 * For a type that can be a primitive or a type-tagged object, get the primitive
 * or the object's type
 */
export const getTypeOrValue = <Name extends boolean | string | undefined>(
  value: { type: Name } | Name,
): Name => (typeof value === "object" ? value.type : value);
