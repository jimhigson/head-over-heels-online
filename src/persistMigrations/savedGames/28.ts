import type { PersistedState } from "redux-persist";
import type { OverrideProperties } from "type-fest";

import type { SavedCharacterRooms } from "../../game/gameState/saving/SavedGameState";
import { fineXyzToBlockXyz } from "../../game/render/projections";
import type {
  ItemInPlay,
  ItemInPlayConfig,
} from "../../model/itemInPlay/ItemInPlay";
import {
  isFreeItem,
  type UnionOfAllItemInPlayTypes,
} from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../model/itemInPlay/ItemState";
import type { HeelsAbilities } from "../../model/itemInPlay/ItemStateMap";
import type { ItemTypeWithDisappearingState } from "../../model/itemInPlay/ItemTypeWithDisappearingState";
import { doorWidth } from "../../model/json/doorStacking";
import {
  type LegacyWallConfig,
  migrateWallConfigInPlace,
  migrateWallTilesInPlace,
} from "../../model/migrations/1/1";
import {
  migrateControllerConfigInPlace,
  migrateControllerStateInPlace,
  migrateSwitchSettingsInPlace,
  migrateTeleporterActivationConfigInPlace,
  migrateTeleporterActivationInPlace,
} from "../../model/migrations/2/2";
import {
  migrateConfigModifiesToControlsInPlace,
  migrateModifiesToControlsInPlace,
} from "../../model/migrations/3/3";
import {
  migrateActivatedToDisabledInPlace,
  migrateControllerMonsterControlsInPlace,
  migrateControlsDisabledInPlace,
  migrateEmitsRenamedFieldsInPlace,
  migrateItemJsonRenamedFieldsInPlace,
  migrateMonsterControlsInPlace,
  migrateRenamedConfigFieldsInPlace,
  migrateTeleporterLiberationConfigInPlace,
  migrateTeleporterLiberationInPlace,
  migrateVerticalLinkDirectionsInPlace,
} from "../../model/migrations/4/4";
import {
  migrateControlsStatesInPlace,
  migrateEmitsLocomotionAndWakesOnInPlace,
  migrateFlipToGangInPlace,
  migrateItemJsonLocomotionAndWakesOnInPlace,
  migrateLocomotionAndWakesOnInPlace,
  migrateSwitchesFlipToGangInPlace,
} from "../../model/migrations/5/5";
import {
  migrateControlsDisappearingInPlace,
  migrateDisappearingConfigInPlace,
  migrateEmitsDisappearingInPlace,
  migrateItemJsonDisappearingInPlace,
} from "../../model/migrations/6/6";
import {
  migrateControlsFacingInPlace,
  migrateFacingToDirectionInPlace,
  migrateRoomControlsFacingInPlace,
} from "../../model/migrations/7/7";
import {
  migrateScrollInPlace,
  migrateScrollsInPlace,
} from "../../model/migrations/9/9";
import type { CharacterName } from "../../model/modelTypes";
import { roomItemsIterable } from "../../model/roomItemsInPlayIterators";
import type { Progression, RoomStateItems } from "../../model/RoomState";
import { completeTimesXyz } from "../../model/times";
import { valuesIter } from "../../utils/entries";
import { neverTime } from "../../utils/neverTime";
import { unitVectors } from "../../utils/vectors/unitVectors";
import {
  alongAxisOfDirectionXy,
  boxWithSize,
  type DirectionXyz8,
  doorAlongAxis,
  originXy,
  unitVector,
  unitXyz,
  type Xyz,
  type XyzBox,
} from "../../utils/vectors/vectors";
import {
  addTypeToCampaignLocatorInPlace,
  type StoredCampaignLocator,
} from "../addTypeToCampaignLocatorInPlace";
import {
  type LegacyPickupsSavedGame,
  movePickupsCollectedToGameInPlayInPlace,
} from "../movePickupsCollectedToGameInPlayInPlace";
import { nameSequelSavesInPlace } from "../nameSequelSavesInPlace";
import { savesInReincarnationChain } from "../savesInReincarnationChain";

/**
 * a direction as an old save could hold it (a friendly name) or as the in-play
 * model now holds it (a unit vector) - old saves are normalised to vectors
 */
type NamedDirectionOrVector = DirectionXyz8 | Xyz;

const asDirectionVector = (direction: NamedDirectionOrVector): Xyz =>
  typeof direction === "string" ? unitVectors[direction] : direction;

/**
 * in-place: convert a config/state's direction-ish field from name to vector,
 * does nothing if already a vector
 *
 * Needed for saves from v26 (released July 2026) and earlier.
 */
const vectoriseInPlace = <F extends string>(
  holder: Partial<Record<F, NamedDirectionOrVector>>,
  field: F,
): void => {
  const value: NamedDirectionOrVector | undefined = holder[field];
  if (typeof value === "string") {
    holder[field] = unitVectors[value];
  }
};

type LegacyFloorConfig = OverrideProperties<
  ItemInPlayConfig<"floor", string, string>,
  {
    /**
     * saves from before floors carried this field omit it (derived on load);
     * saves from before directions were vectorised carry side names
     */
    doorExpandedSides?: Array<NamedDirectionOrVector>;
  }
>;

/**
 * saves from before floors carried `doorExpandedSides` omit it, but the
 * physical door expansion is already baked into the saved floor's box, so the
 * expanded sides are recovered by comparing against the natural footprint:
 * expanding towards/right shifts the position while away/left only grows the
 * dimensions (mirroring how loadFloor expands).
 *
 * Needed for saves from v26 (released July 2026) and earlier.
 */
const migrateFloorConfigInPlace = (
  config: LegacyFloorConfig,
  /** the floor's (possibly door-expanded) baked box */
  box: Readonly<XyzBox>,
): void => {
  if (config.doorExpandedSides !== undefined) {
    // saves written when the sides were names normalise to vectors:
    //
    // no released save needs this - only dev builds before v27 wrote names
    config.doorExpandedSides = config.doorExpandedSides.map(asDirectionVector);
    return;
  }

  const { naturalFootprint } = config;
  const doorExpandedSides: Array<Xyz> = [];

  const shiftX = naturalFootprint.position.x - box.x;
  if (shiftX > 0) {
    doorExpandedSides.push(unitVectors.right);
  }
  if (box.xd - naturalFootprint.aabb.x > shiftX) {
    doorExpandedSides.push(unitVectors.left);
  }

  const shiftY = naturalFootprint.position.y - box.y;
  if (shiftY > 0) {
    doorExpandedSides.push(unitVectors.towards);
  }
  if (box.yd - naturalFootprint.aabb.y > shiftY) {
    doorExpandedSides.push(unitVectors.away);
  }

  config.doorExpandedSides = doorExpandedSides;
};

/**
 * what an item looked like in saves from before the position and aabb were
 * merged into the state box: the collision size on the item root, the
 * position alone in state
 */
type LegacyBoxCarrier = {
  aabb?: Xyz;
  state: { box?: XyzBox; position?: Xyz };
};

/**
 * saves from before Heels held what to pick up next marked it on the item.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const deleteWouldPickUpNextInPlace = (item: { state: object }): void => {
  delete (item.state as { wouldPickUpNext?: boolean }).wouldPickUpNext;
};

const itemTypesWithDisappearingState = {
  barrier: true,
  block: true,
  conveyor: true,
} as const satisfies Record<ItemTypeWithDisappearingState, true>;

/**
 * saves from before `disappearing` was a boolean, held only by the types
 * switches can make disappear, gave every item how it disappears, or null
 * for not disappearing.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const migrateDisappearingInPlace = (
  item: UnionOfAllItemInPlayTypes<string, string>,
): void => {
  const state = item.state as {
    disappearing?: { on: string } | boolean | null;
  };
  if (!(item.type in itemTypesWithDisappearingState)) {
    delete state.disappearing;
  } else if (typeof state.disappearing === "object") {
    state.disappearing = state.disappearing !== null;
  }
};

/**
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const migrateSceneryPlayerInPlace = (
  sceneryPlayer: ItemInPlay<"sceneryPlayer", string, string>,
): void => {
  // Needed for saves from v26 (released July 2026) and earlier.
  vectoriseInPlace(
    sceneryPlayer.config as { direction?: NamedDirectionOrVector },
    "direction",
  );
  // saves from before scenery players held a facing vector omit it; they
  // face their configured start direction:
  sceneryPlayer.state.visualFacingVector ??= sceneryPlayer.config.direction;
};

/**
 * a mirror's state as saves wrote it before the way it last turned was named
 * `rotates`
 */
type LegacyMirrorState = ItemState<"mirror", string, string> & {
  flipDirection?: "anticlockwise" | "clockwise";
};

/**
 * saves from before Dec '25 omit the visual facing; it starts at the direction.
 *
 * Needed for saves from v1.13.0 (released December 2025) and earlier.
 */
const migratePlayableStateInPlace = (
  playableState: ItemState<CharacterName, string, string>,
): void => {
  playableState.visualFacingVector ??= playableState.direction;
};

/**
 * saves from before free items recorded the speed they were carried at omit it.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const migrateLiftVelInPlace = (
  item: UnionOfAllItemInPlayTypes<string, string>,
): void => {
  if (isFreeItem(item)) {
    item.state.liftVel ??= { z: 0, atRoomTime: neverTime };
  }
};

/**
 * saves from before every in-play config had complete times hold them as
 * the json gave them: partial, or absent
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const completeConfigTimesInPlace = (
  item: UnionOfAllItemInPlayTypes<string, string>,
): void => {
  const config = item.config as { times?: Partial<Xyz> };
  config.times =
    config.times === undefined ? unitXyz : completeTimesXyz(config.times);
};

/**
 * saves from before joysticks voted on the direction of what they control hold
 * only the time it was last controlled; any votes from then have long expired.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const migrateJoystickVotesInPlace = (
  item: UnionOfAllItemInPlayTypes<string, string>,
): void => {
  if (isFreeItem(item)) {
    item.state.joystickVotes ??= { atRoomTime: neverTime, total: originXy };
    delete (item.state as { controlledWithJoystickAtRoomTime?: number })
      .controlledWithJoystickAtRoomTime;
  }
};

/**
 * saves from before Heels held what to pick up next omit it.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const migrateHeelsAbilitiesInPlace = (
  heelsAbilities: HeelsAbilities<string, string>,
): void => {
  heelsAbilities.wouldPickUpNextItemId ??= null;
};

/**
 * every item in the room, and the one Heels is carrying, which is kept in the
 * state of whoever carries it
 */
function* itemsIncludingCarried(
  roomItems: RoomStateItems<string, string>,
): Generator<UnionOfAllItemInPlayTypes<string, string>> {
  for (const item of roomItemsIterable(roomItems)) {
    yield item;
    const maybeCarried =
      item.type === "heels" ? item.state.carrying
      : item.type === "headOverHeels" ? item.state.heels.carrying
      : null;
    if (maybeCarried !== null) {
      yield maybeCarried;
    }
  }
}

/**
 * saves from before `state.box` carried `state.position` + a root `aabb`;
 * merge them into the box and drop the legacy fields.
 *
 * Needed for saves from v26 (released July 2026) and earlier.
 */
const migrateItemBoxInPlace = (item: LegacyBoxCarrier): void => {
  if (item.state.box === undefined) {
    const maybePosition = item.state.position;
    const maybeAabb = item.aabb;
    if (
      import.meta.env.DEV &&
      (maybePosition === undefined || maybeAabb === undefined)
    ) {
      throw new Error(
        "saved item has neither a state box nor a legacy position + aabb",
      );
    }
    item.state.box = boxWithSize(maybePosition!, maybeAabb!);
  }
  // unconditionally, so a save written by an intermediate version that carried
  // both shapes does not keep the legacy fields and write them back out:
  delete item.state.position;
  delete item.aabb;
};

/**
 * give the `flip` entries of in-play switches that all flip each other as
 * `gang`, from the settings they are at. The switches must already have their
 * settings as `isOn`
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const migrateInPlayFlipToGangInPlace = (
  roomItems: RoomStateItems<string, string>,
): void => {
  const switches = new Map<
    string,
    { config: ItemInPlayConfig<"switch">; isOn: boolean }
  >();
  for (const item of roomItemsIterable(roomItems)) {
    if (item.type === "switch" && item.jsonItemId !== undefined) {
      switches.set(item.jsonItemId, {
        config: item.config,
        isOn: item.state.isOn,
      });
    }
  }
  migrateSwitchesFlipToGangInPlace(switches);
};

/**
 * give the directions in-play switches, buttons and timers turn their targets
 * to as `direction`
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
const migrateInPlayControlsFacingInPlace = (
  roomItems: RoomStateItems<string, string>,
): void => {
  for (const item of roomItemsIterable(roomItems)) {
    if (
      item.type === "switch" ||
      item.type === "button" ||
      item.type === "timer"
    ) {
      migrateControlsFacingInPlace(item.config);
    }
    if (item.type === "timer") {
      // a timer's state copies its config:
      migrateControlsFacingInPlace(item.state);
    }
  }
};

/**
 * migrate the rooms embedded in a saved game to the current format. Saves
 * embed both the room json and the loaded (in-play) items exactly as the
 * version that wrote them loaded them, so a save from an old version can
 * carry formats the current code no longer loads - eg walls without tiles
 * (v25 and earlier), or direction names where the in-play model now holds unit
 * vectors; this normalises them, once, as stored saves are migrated.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateSavedCharacterRoomsInPlace = <RoomId extends string>(
  savedCharacterRooms: SavedCharacterRooms<RoomId>,
): void => {
  // head and heels can be in the same room (the same object twice):
  for (const room of new Set(valuesIter(savedCharacterRooms))) {
    // Needed for saves from v25 (released June 2026) and earlier.
    migrateWallTilesInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateTeleporterActivationInPlace(room.roomJson);
    migrateTeleporterLiberationInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateSwitchSettingsInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateModifiesToControlsInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateFlipToGangInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateRenamedConfigFieldsInPlace(room.roomJson);
    migrateLocomotionAndWakesOnInPlace(room.roomJson);
    migrateDisappearingConfigInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateMonsterControlsInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateVerticalLinkDirectionsInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateRoomControlsFacingInPlace(room.roomJson);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateScrollsInPlace(room.roomJson);

    // saves from before change-tracking was a progression count omit these:
    //
    // Needed for saves from v26 (released July 2026) and earlier.
    room.progression ??= 0 as Progression;
    // saves from before rooms recorded when their frame started omit it - the
    // first frame after loading sets it anyway:
    //
    // Needed for saves from v27 (released August 2026) and earlier.
    room.roomFrameStartTime ??= room.roomTime;

    for (const item of itemsIncludingCarried(room.items)) {
      migrateItemBoxInPlace(item as LegacyBoxCarrier);
      // Needed for saves from v26 (released July 2026) and earlier.
      item.state.movedOrResizedOnProgression ??= 0 as Progression;
      deleteWouldPickUpNextInPlace(item);
      migrateDisappearingInPlace(item);
      migrateLiftVelInPlace(item);
      migrateJoystickVotesInPlace(item);
      if (
        item.type === "switch" ||
        item.type === "button" ||
        item.type === "timer"
      ) {
        // fields are renamed within `controls` and their states, so those
        // are named first:
        //
        // Needed for saves from v27 (released August 2026) and earlier.
        migrateControllerConfigInPlace(item.config);
        migrateConfigModifiesToControlsInPlace(item.config);
      }
      // Needed for saves from v27 (released August 2026) and earlier.
      migrateItemJsonRenamedFieldsInPlace(item);
      migrateItemJsonLocomotionAndWakesOnInPlace(item);
      migrateItemJsonDisappearingInPlace(item);
      // Needed for saves from v27 (released August 2026) and earlier.
      migrateScrollInPlace(item);
      // monsters, moving platforms, charles and the players:
      //
      // Needed for saves from v27 (released August 2026) and earlier.
      migrateFacingToDirectionInPlace(item.state);
      // no released save needs this - only dev builds before v27 wrote names
      if (item.hintShadowDirections !== undefined) {
        item.hintShadowDirections =
          item.hintShadowDirections.map(asDirectionVector);
      }

      switch (item.type) {
        case "wall": {
          const config = item.config as unknown as LegacyWallConfig;
          const alongAxis =
            typeof config.direction === "string" ?
              doorAlongAxis(config.direction)
            : alongAxisOfDirectionXy(config.direction);
          // Needed for saves from v25 (released June 2026) and earlier.
          migrateWallConfigInPlace(
            config,
            room.planet,
            fineXyzToBlockXyz(item.state.box)[alongAxis],
          );
          // Needed for saves from v26 (released July 2026) and earlier.
          vectoriseInPlace(config, "direction");
          // in-play walls hold their length as times too (completed below):
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          const maybeTiles = config.tiles;
          if (import.meta.env.DEV && maybeTiles === undefined) {
            throw new Error("saved wall has no tiles after migrating them");
          }
          config.times = { [alongAxis]: maybeTiles!.length };
          break;
        }
        case "floor":
          migrateFloorConfigInPlace(
            item.config as LegacyFloorConfig,
            item.state.box,
          );
          break;
        case "doorLegs":
          // Needed for saves from v26 (released July 2026) and earlier.
          vectoriseInPlace(
            item.config as { direction?: NamedDirectionOrVector },
            "direction",
          );
          // all saved legs are under the whole of their door:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.config.part ??= "whole";
          item.config.times = {
            ...unitXyz,
            [alongAxisOfDirectionXy(item.config.direction)]: doorWidth,
          };
          break;
        case "doorFrame":
          // Needed for saves from v26 (released July 2026) and earlier.
          vectoriseInPlace(
            item.config as { direction?: NamedDirectionOrVector },
            "direction",
          );
          break;
        case "firedDoughnut":
          // Needed for saves from v26 (released July 2026) and earlier.
          vectoriseInPlace(
            item.config as { direction?: NamedDirectionOrVector },
            "direction",
          );
          // doughnuts the player fired were saved without a direction:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.config.direction ??= unitVector(item.state.vels.fired);
          break;
        case "lamp":
          // Needed for saves from v26 (released July 2026) and earlier.
          vectoriseInPlace(
            item.config as { direction?: NamedDirectionOrVector },
            "direction",
          );
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateActivatedToDisabledInPlace(item.state);
          break;
        case "conveyor": {
          // Needed for saves from v26 (released July 2026) and earlier.
          vectoriseInPlace(
            item.config as { direction: NamedDirectionOrVector },
            "direction",
          );
          vectoriseInPlace(
            item.state as { direction: NamedDirectionOrVector },
            "direction",
          );
          // conveyors no longer keep this in state:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          delete (item.state as { moving?: boolean }).moving;
          // used to be optional, now required
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          break;
        }
        case "deadlyBlock":
          // used to be optional, now required
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          break;
        case "bubbleRobot":
        case "computerBot":
        case "cyberman":
        case "dalek":
        case "elephant":
        case "elephantHead":
        case "emperor":
        case "emperorsGuardian":
        case "helicopterBug":
        case "homingBot":
        case "monkey":
        case "skiHead":
        case "turtle":
          // Needed for saves from v26 (released July 2026) and earlier.
          vectoriseInPlace(
            item.config as { direction?: NamedDirectionOrVector },
            "direction",
          );
          // saves from before these were initialised omit them:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.durationOfTouch ??= 0;
          item.state.busyLickingDoughnutsOffFace ??= false;
          // saves from before controllers could change it go as configured:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.locomotion ??= item.config.locomotion;
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateActivatedToDisabledInPlace(item.state);
          break;
        case "movingPlatform":
          // Needed for saves from v26 (released July 2026) and earlier.
          vectoriseInPlace(
            item.config as { direction?: NamedDirectionOrVector },
            "direction",
          );
          // saves from before these were initialised omit them:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.durationOfTouch ??= 0;
          item.state.timeOfLastDirectionChange ??= Number.NEGATIVE_INFINITY;
          // saves from before controllers could change it go as configured:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.locomotion ??= item.config.locomotion;
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateActivatedToDisabledInPlace(item.state);
          break;
        case "charles":
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateActivatedToDisabledInPlace(item.state);
          // used to be optional, now required
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          break;
        case "lift":
          // a lift's state copies its config:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          vectoriseInPlace(
            item.config as { direction: NamedDirectionOrVector },
            "direction",
          );
          vectoriseInPlace(
            item.state as { direction: NamedDirectionOrVector },
            "direction",
          );
          // saves from before lifts could be disabled omit it:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          break;
        case "sceneryPlayer":
          migrateSceneryPlayerInPlace(item);
          break;
        case "teleporter":
        case "portableTeleporter":
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateTeleporterActivationConfigInPlace(item.config);
          migrateTeleporterLiberationConfigInPlace(item.config);
          // saves from before teleporters could be disabled omit it:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          break;
        case "head":
          migratePlayableStateInPlace(item.state);
          break;
        case "switch":
          // used to be optional, now required
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateControllerStateInPlace(item.state);
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateControllerMonsterControlsInPlace(item.config, room.roomJson);
          break;
        case "button":
          // used to be optional, now required
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateControllerMonsterControlsInPlace(item.config, room.roomJson);
          break;
        case "timer":
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateActivatedToDisabledInPlace(item.state);
          // a timer's state copies its config:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateControllerConfigInPlace(item.state);
          migrateControllerStateInPlace(item.state);
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateConfigModifiesToControlsInPlace(item.state);
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateControlsDisabledInPlace(item.state);
          migrateControlsStatesInPlace(item.state);
          migrateControlsDisappearingInPlace(item.state);
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateControllerMonsterControlsInPlace(item.config, room.roomJson);
          migrateControllerMonsterControlsInPlace(item.state, room.roomJson);
          break;
        case "emitter":
          // an emitter's state copies its config:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          migrateEmitsRenamedFieldsInPlace(item.state.emits);
          migrateEmitsLocomotionAndWakesOnInPlace(item.state.emits);
          migrateEmitsDisappearingInPlace(item.state.emits);
          // saves from before emitters could be disabled omit it:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          break;
        case "joystick":
          // saves from before joysticks could be disabled omit it:
          //
          // Needed for saves from v27 (released August 2026) and earlier.
          item.state.disabled ??= false;
          break;
        case "mirror": {
          // Needed for saves from v27 (released August 2026) and earlier.
          const mirrorState: LegacyMirrorState = item.state;
          if (mirrorState.flipDirection !== undefined) {
            mirrorState.rotates = mirrorState.flipDirection;
            delete mirrorState.flipDirection;
          }
          break;
        }
        case "heels":
          migratePlayableStateInPlace(item.state);
          migrateHeelsAbilitiesInPlace(item.state);
          break;
        case "headOverHeels":
          migratePlayableStateInPlace(item.state);
          migrateHeelsAbilitiesInPlace(item.state.heels);
          break;
      }
      // after the migrations above, since some read the times as saved (eg a
      // legacy wall's length):
      completeConfigTimesInPlace(item);
    }
    // after every item's own migrations, which give switches `isOn`:
    //
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateInPlayFlipToGangInPlace(room.items);
    // Needed for saves from v27 (released August 2026) and earlier.
    migrateInPlayControlsFacingInPlace(room.items);
  }
};

/**
 * a save as the last release (v27) wrote it
 */
type V27SavedGame = LegacyPickupsSavedGame & {
  saveTime: number;
  gameState: {
    characterRooms: SavedCharacterRooms<string>;
    entryState: Partial<Record<CharacterName, { facing: Xyz }>>;
  };
  gameInPlay: {
    campaignLocator?: StoredCampaignLocator;
    reincarnationPoint?: V27SavedGame;
  };
};

/**
 * move pickupsCollected from each save's gameState to its gameInPlay, and bring
 * its rooms up to the current item formats, so a save never needs migrating as
 * a game is loaded from it. Also give campaign locators their type, and move
 * saves of the sequel to the one name it now has.
 *
 * Needed for saves from v27 (released August 2026) and earlier.
 */
export const migrateSavedGamesTo28 = (
  state: PersistedState,
): PersistedState => {
  if (!state) {
    return state;
  }
  const { saves, lastSavedCampaignLocator } = state as unknown as {
    saves: Record<string, V27SavedGame>;
    lastSavedCampaignLocator?: StoredCampaignLocator;
  };
  if (lastSavedCampaignLocator !== undefined) {
    addTypeToCampaignLocatorInPlace(lastSavedCampaignLocator);
  }
  for (const save of valuesIter(saves)) {
    for (const chainedSave of savesInReincarnationChain(save)) {
      movePickupsCollectedToGameInPlayInPlace(chainedSave);
      const { characterRooms, entryState } = chainedSave.gameState;
      migrateSavedCharacterRoomsInPlace(characterRooms);
      for (const characterEntryState of valuesIter(entryState)) {
        migrateFacingToDirectionInPlace(characterEntryState);
      }
      const { campaignLocator } = chainedSave.gameInPlay;
      if (campaignLocator !== undefined) {
        addTypeToCampaignLocatorInPlace(campaignLocator);
      }
    }
  }
  nameSequelSavesInPlace({ saves, lastSavedCampaignLocator });
  return state;
};
