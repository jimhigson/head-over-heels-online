import type { Subset } from "../../utils/Subset";
import type { Disappear } from "../Disappear";
import type { JsonItemType } from "./JsonItem";

/**
 * what each item type's config can be made to disappear on - the single source
 * of truth, from which the configs' `disappearing` types are derived
 */
export const disappearOnValuesByItemType = {
  barrier: ["touch"],
  block: ["stand"],
  conveyor: ["stand"],
} as const satisfies { [T in JsonItemType]?: readonly Disappear["on"][] };

/**
 * the `disappearing` an item type's config allows
 */
export type DisappearingOf<T extends keyof typeof disappearOnValuesByItemType> =
  Subset<Disappear, { on: (typeof disappearOnValuesByItemType)[T][number] }>;
