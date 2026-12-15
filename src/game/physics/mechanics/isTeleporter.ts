import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";

/** whether the item is a teleporter, fixed or portable - whether active or not */
export const isTeleporter = <RoomId extends string, RoomItemId extends string>(
  item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
) => item.type === "teleporter" || item.type === "portableTeleporter";
