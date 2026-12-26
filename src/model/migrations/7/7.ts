import type { UnknownRecord } from "type-fest";

import { emptyArray } from "../../../utils/empty";
import { valuesIter } from "../../../utils/entries";
import type { CampaignToMigrate } from "../CampaignToMigrate";
import type { RoomToMigrate } from "../RoomToMigrate";

/**
 * a room's json in format 6, as far as the migration to format 7 reads it
 */
export type RoomInFormat6 = RoomToMigrate & {
  items: Record<string, UnknownRecord & { type: string; config: object }>;
};

/**
 * an in-play state, `controls` entry or `trueState`/`falseState` that can give
 * a direction as `facing`
 */
type LegacyFacingHolder = UnknownRecord & {
  facing?: unknown;
  direction?: unknown;
};

/**
 * give the direction an item faces as `direction`, as its config does
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateFacingToDirectionInPlace = (
  holder: LegacyFacingHolder,
): void => {
  if (holder.facing !== undefined) {
    holder.direction = holder.facing;
    delete holder.facing;
  }
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config), as far as its `controls`
 */
type LegacyFacingControllerConfig = UnknownRecord & {
  controls?: (LegacyFacingHolder & {
    trueState?: LegacyFacingHolder;
    falseState?: LegacyFacingHolder;
  })[];
};

/**
 * give the directions a controller turns its targets to as `direction`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateControlsFacingInPlace = (
  config: LegacyFacingControllerConfig,
): void => {
  for (const entry of config.controls ?? emptyArray) {
    migrateFacingToDirectionInPlace(entry);
    if (entry.trueState !== undefined) {
      migrateFacingToDirectionInPlace(entry.trueState);
    }
    if (entry.falseState !== undefined) {
      migrateFacingToDirectionInPlace(entry.falseState);
    }
  }
};

/**
 * give the directions every controller of a room json turns its targets to as
 * `direction`. Idempotent
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateRoomControlsFacingInPlace = (room: RoomInFormat6): void => {
  for (const { type, config } of valuesIter(room.items)) {
    if (type === "switch" || type === "button" || type === "timer") {
      migrateControlsFacingInPlace(config as LegacyFacingControllerConfig);
    }
  }
};

/**
 * migrate a campaign from format 6 to format 7
 */
export const migrateToFormat7 = (campaign: CampaignToMigrate): void => {
  // the campaign's rooms are in format 6:
  for (const room of valuesIter(
    campaign.rooms as Record<string, RoomInFormat6>,
  )) {
    migrateRoomControlsFacingInPlace(room);
  }
};
