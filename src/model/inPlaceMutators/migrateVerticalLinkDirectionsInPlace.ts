import type { UnknownRecord } from "type-fest";

import { type AnyRoomJson, roomVerticalLinkHolders } from "../RoomJson";

/**
 * a sub-room as campaigns and saves made before its vertical links were keyed
 * by direction held them
 */
type LegacyVerticalLinkHolder = UnknownRecord & {
  above?: unknown;
  below?: unknown;
};

/**
 * key every sub-room's vertical links by their direction, `up` and `down`.
 * Idempotent, so safe to run on rooms already migrated
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateVerticalLinkDirectionsInPlace = (
  room: AnyRoomJson,
): void => {
  for (const holder of roomVerticalLinkHolders(room)) {
    const legacyHolder = holder as LegacyVerticalLinkHolder;
    const { above, below } = legacyHolder;
    if (above !== undefined) {
      legacyHolder.up = above;
      delete legacyHolder.above;
    }
    if (below !== undefined) {
      legacyHolder.down = below;
      delete legacyHolder.below;
    }
  }
};
