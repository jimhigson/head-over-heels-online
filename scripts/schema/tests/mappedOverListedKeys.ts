/* eslint-disable @typescript-eslint/no-unused-vars */
const changeableFields = ["disabled", "top"] as const;

type LiftState = { disabled: boolean; top: number; vels: number };

// keyed by a list of names rather than `keyof`, so its properties have no
// declarations of their own:
type Test = {
  [Field in (typeof changeableFields)[number]]?: LiftState[Field];
};
