import type { UnknownRecord } from "type-fest";

/**
 * a room as a migration takes it, in the format its campaign was saved in: all
 * that every format has held is its items, keyed by id
 */
export type RoomToMigrate = UnknownRecord & {
  items: Record<string, UnknownRecord>;
};
