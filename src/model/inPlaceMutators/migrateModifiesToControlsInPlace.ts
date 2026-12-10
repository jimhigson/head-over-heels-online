import type { UnknownRecord } from "type-fest";

import { valuesIter } from "../../utils/entries";
import type { AnyRoomJson } from "../RoomJson";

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
export const migrateModifiesToControlsInPlace = (room: AnyRoomJson): void => {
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
