import { itemBehaviourKey } from "../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";

/**
 * it matters what order items are processed in - for example, lifts move but nothing can move a lift, so
 * lifts should be processed first so they can push everything else before they can also move and fail
 * to push the lift
 */
export const itemTickOrderComparator = (
  a: UnionOfAllItemInPlayTypes,
  b: UnionOfAllItemInPlayTypes,
) => a[itemBehaviourKey].tickOrder - b[itemBehaviourKey].tickOrder;
