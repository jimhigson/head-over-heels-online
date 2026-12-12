import {
  directionsXy4,
  directionsXy8,
  type DirectionXyz8,
} from "../../utils/vectors/vectors";
import { liftDirections } from "./ItemConfigMap";
import type { JsonItemType } from "./JsonItem";

/**
 * the `startDirection` values each item type's config allows - the single
 * source of truth, from which the configs' `startDirection` types are derived.
 * Monsters' vary by monster, so are given by `monsterStartDirectionValues`
 */
export const startDirectionValuesByItemType = {
  sceneryPlayer: directionsXy8,
  movingPlatform: directionsXy4,
  lift: liftDirections,
} as const satisfies { [T in JsonItemType]?: readonly DirectionXyz8[] };

/**
 * the `startDirection` values an item type's config allows
 */
export type StartDirectionOf<
  T extends keyof typeof startDirectionValuesByItemType,
> = (typeof startDirectionValuesByItemType)[T][number];
