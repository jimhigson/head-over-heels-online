import type { UnknownRecord } from "type-fest";

import type { Xyz } from "../../utils/vectors/vectors";

/**
 * an item's json as a migration takes it: what every format has given every
 * item, whatever its type
 */
export type ItemToMigrate = UnknownRecord & {
  type: string;
  position: Xyz;
  config: UnknownRecord;
};

/**
 * a room as a migration takes it, in the format its campaign was saved in: all
 * that every format has held is its items, keyed by id
 */
export type RoomToMigrate<
  /**
   * what the room's items can be - a migration can add the old shapes of the
   * items it changes
   */
  Item extends ItemToMigrate = ItemToMigrate,
> = UnknownRecord & {
  items: Record<string, Item>;
};
