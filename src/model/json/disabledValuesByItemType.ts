import type { JsonItemType } from "./JsonItem";
import type { Disabled } from "./utilityJsonConfigTypes";

/**
 * the `disabled` values each item type's config allows - the single source of
 * truth, from which the configs' `disabled` types are derived. Monsters' vary
 * by monster, so are given by `monsterDisabledValues`
 */
export const disabledValuesByItemType = {
  deadlyBlock: [false, true],
  conveyor: [false, true],
  charles: [false, true],
  lamp: [false, true],
  switch: [false, true],
  button: [false, true],
  timer: [false, true],
  movingPlatform: [
    // false (the default): already moving when enter room
    false,
    // enabled when stood on
    "until-stand",
    // true: needs to be enabled by a switch
    true,
  ],
} as const satisfies { [T in JsonItemType]?: readonly Disabled[] };

/**
 * the `disabled` values an item type's config allows
 */
export type DisabledOf<T extends keyof typeof disabledValuesByItemType> =
  (typeof disabledValuesByItemType)[T][number];
