/**
 * type equivalent of @see typeOrString
 */
export type TypeOrString<V> = V extends { type: infer Name } ? Name : V;

/**
 * For a type that can be a string or a type-tagged object, get the name
 */
export const typeOrString = <Name extends string>(
  value: { type: Name } | Name,
): Name => (typeof value === "string" ? value : value.type);
