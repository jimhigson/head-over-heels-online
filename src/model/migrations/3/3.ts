import type { UnknownRecord } from "type-fest";

import { valuesIter } from "../../../utils/entries";
import type { CampaignToMigrate } from "../CampaignToMigrate";
import type { RoomToMigrate } from "../RoomToMigrate";

/**
 * an item's json in format 2, as far as the migration to format 3 reads it
 */
type ItemInFormat2 = UnknownRecord & { type: string; config: UnknownRecord };

/**
 * a room's json in format 2, as far as the migration to format 3 reads it
 */
export type RoomInFormat2 = RoomToMigrate & {
  items: Record<string, ItemInFormat2>;
};

/**
 * a `controls` entry as campaigns and saves made before `controls` named it
 */
type LegacyControlsEntry = UnknownRecord & {
  targets?: unknown;
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config) as campaigns and saves made before `controls` named it
 */
type LegacyControllerConfig = UnknownRecord & {
  modifies?: LegacyControlsEntry[];
};

/**
 * give what a switch, button or timer controls as `controls`, each entry
 * listing its items as `itemIds`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateConfigModifiesToControlsInPlace = (
  config: LegacyControllerConfig,
): void => {
  const { modifies } = config;
  if (modifies === undefined) {
    return;
  }
  for (const entry of modifies) {
    if ("targets" in entry) {
      entry.itemIds = entry.targets;
      delete entry.targets;
    }
  }
  config.controls = modifies;
  delete config.modifies;
};

/**
 * migrate every switch, button and timer of a room json to `controls`.
 * Idempotent, so safe to run on rooms already migrated
 *
 * Needed for campaigns authored before `controls`, loaded from the db or kept
 * in the editor.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateModifiesToControlsInPlace = (room: RoomInFormat2): void => {
  for (const item of valuesIter(room.items)) {
    if (
      item.type === "switch" ||
      item.type === "button" ||
      item.type === "timer"
    ) {
      migrateConfigModifiesToControlsInPlace(item.config);
    }
  }
};

/**
 * migrate a campaign from format 2 to format 3
 */
export const migrateToFormat3 = (campaign: CampaignToMigrate): void => {
  // the campaign's rooms are in format 2:
  for (const room of valuesIter(
    campaign.rooms as Record<string, RoomInFormat2>,
  )) {
    migrateModifiesToControlsInPlace(room);
  }
};
