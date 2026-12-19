import type { UnknownRecord } from "type-fest";

import type { AnyRoomJson } from "../RoomJson";
import { iterateRoomJsonItemsWithIds } from "../RoomJsonItemIterators";

/**
 * a `controls` entry as campaigns and saves made before `gang` named how it
 * switches switches. A `flip` entry toggled its switches every time its
 * controller changed
 */
type LegacyControlsEntry = UnknownRecord & {
  expectType: string;
  itemIds?: string[];
  flip?: true;
};

/**
 * a switch's, button's or timer's config (or a timer's state, which copies its
 * config) as campaigns and saves made before `gang`
 */
type LegacyControllerConfig = UnknownRecord & {
  controls?: LegacyControlsEntry[];
};

/**
 * whether each switch in a room is on, by its json item id
 */
export type SwitchSettings = ReadonlyMap<string, boolean>;

/**
 * the entries a `flip` entry becomes: one ganging in step the switches that
 * are set as its controller is, and one out of step the rest
 */
const gangEntries = (
  entry: LegacyControlsEntry,
  /**
   * the json item id of the controller
   */
  controllerId: string,
  controllerIsOn: boolean,
  switchSettings: SwitchSettings,
): LegacyControlsEntry[] => {
  const targetIdsByInStep = Map.groupBy(
    (entry.itemIds ?? switchSettings.keys().toArray()).filter(
      // a controller doesn't switch itself, and ids of items not in the room
      // switch nothing:
      (itemId) => itemId !== controllerId && switchSettings.has(itemId),
    ),
    (itemId) => switchSettings.get(itemId) === controllerIsOn,
  );

  delete entry.flip;
  if (targetIdsByInStep.size < 2) {
    // every target is in step, or every target out of step:
    const [gang = true] = targetIdsByInStep.keys();
    return [{ ...entry, gang }];
  }
  return targetIdsByInStep
    .entries()
    .map(([gang, itemIds]) => ({ ...entry, gang, itemIds }))
    .toArray();
};

/**
 * give a controller's `flip` entries as `gang`: in step for the switches set
 * as the controller is, out of step for the rest, so each keeps changing to
 * the setting toggling it gave
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateControllerFlipToGangInPlace = (
  config: LegacyControllerConfig,
  /**
   * the json item id of the controller
   */
  controllerId: string,
  controllerIsOn: boolean,
  switchSettings: SwitchSettings,
): void => {
  const { controls } = config;
  if (controls !== undefined) {
    config.controls = controls.flatMap((entry) =>
      entry.flip === undefined ?
        entry
      : gangEntries(entry, controllerId, controllerIsOn, switchSettings),
    );
  }
};

/**
 * give every switch's, button's and timer's `flip` entries as `gang`, from the
 * settings the room's controllers start at. Idempotent, so safe to run on
 * rooms already migrated. The room's controllers must already have their
 * settings as `initiallyOn` and their entries as `controls`
 *
 * Needed for campaigns and saves from v27 (released August 2026) and earlier.
 */
export const migrateFlipToGangInPlace = (room: AnyRoomJson): void => {
  const switchSettings: SwitchSettings = new Map(
    iterateRoomJsonItemsWithIds(room.items, "switch").map(
      ([itemId, { config }]) => [itemId, config.initiallyOn],
    ),
  );
  for (const [itemId, controller] of iterateRoomJsonItemsWithIds(
    room.items,
    "switch",
    "button",
    "timer",
  )) {
    migrateControllerFlipToGangInPlace(
      controller.config,
      itemId,
      // buttons start unpressed:
      controller.type !== "button" && controller.config.initiallyOn,
      switchSettings,
    );
  }
};
