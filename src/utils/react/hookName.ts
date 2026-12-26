/**
 * the (typecheck time) name of the hook for something, eg `useUsername` for `username`
 */
export type HookName<Name extends string> = `use${Capitalize<Name>}`;

/**
 * the (runtime) name of the hook for something, eg `useUsername` for `username`
 */
export const hookName = <Name extends string>(name: Name): HookName<Name> =>
  `use${name.charAt(0).toUpperCase()}${name.slice(1)}` as HookName<Name>;
