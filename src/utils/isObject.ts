/**
 * whether a value is an object (null is not), narrowed to the object types it
 * may be
 */
export const isObject = <T>(value: T): value is Extract<T, object> =>
  typeof value === "object" && value !== null;
