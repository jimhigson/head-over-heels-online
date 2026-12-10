import type { AllUnionFields, Merge } from "type-fest";

import { isSoundId } from "../../../_generated/sfxdex/soundIds";
import {
  itemBehaviourKey,
  type ItemInPlay,
} from "../../../model/itemInPlay/ItemInPlay";
import type {
  PlayableItem,
  UnionOfAllItemInPlayTypes,
} from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import {
  resolveTeleporterLanding,
  type UnresolvableLandingReason,
} from "../../../model/json/resolveTeleporterLanding";
import {
  type CharacterName,
  type IndividualCharacterName,
  otherIndividualCharacterName,
} from "../../../model/modelTypes";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import type { RoomJson } from "../../../model/RoomJson";
import { roomSpatialIndexKey, type RoomState } from "../../../model/RoomState";
import {
  characterRoomChange,
  roomExplored,
} from "../../../store/slices/gameInPlay/gameInPlaySlice";
import {
  selectCurrentCampaign,
  selectRoomPickupsCollected,
} from "../../../store/slices/gameMenus/gameMenusSelectors";
import { store } from "../../../store/store";
import { emptyObject } from "../../../utils/empty";
import { neverTime } from "../../../utils/neverTime";
import {
  addXyz,
  scaleXyz,
  subXyz,
  type Xyz,
  type XyzBox,
  xyzEqual,
} from "../../../utils/vectors/vectors";
import { findCollisionBoxWithIndex } from "../../collision/aabbCollision";
import { isTeleporter } from "../../physics/mechanics/teleporterIsActive";
import { blockSizePx } from "../../physics/mechanicsConstants";
import { moveItemInSteps } from "../../physics/moveItem/moveItemInSteps";
import { blockXyzToFineXyz } from "../../render/projections";
import type { GameState } from "../GameState";
import {
  selectCurrentPlayableItem,
  selectHeelsAbilities,
} from "../gameStateSelectors/selectPlayableItem";
import { loadRoom } from "../loadRoom/loadRoom";
import { createRoomEntrySound } from "../loadRoom/loadRoomEntrySound";
import { entryState } from "../PlayableEntryState";
import { saveGameThunk } from "../saving/saveGameThunk";
import { addItemToRoom } from "./addItemToRoom";
import { deleteItemFromRoom } from "./deleteItemFromRoom";
import { removeHushPuppiesFromRoom } from "./removeHushPuppiesFromRoom";
import { updateItemPosition } from "./updateItemBox";

const log = 0;

type ChangeCharacterRoomOptions<
  RoomId extends string,
  RoomItemId extends string,
> =
  | {
      changeType: "level-select";
      gameState: GameState<RoomId>;
      // infer RoomItemId from the playable item - could take a room parameter too to infer this from
      playableItem?: PlayableItem<CharacterName, NoInfer<RoomId>, RoomItemId>;
      toRoomId: NoInfer<RoomId>;
      sourceItem?: undefined;
    }
  | {
      changeType: "portal";
      gameState: GameState<RoomId>;
      // infer RoomItemId from the playable item - could take a room parameter too to infer this from
      playableItem?: PlayableItem<CharacterName, NoInfer<RoomId>, RoomItemId>;
      toRoomId: NoInfer<RoomId>;
      /* position relative to the portal in the source room */
      sourceItem: ItemInPlay<"portal", NoInfer<RoomId>, NoInfer<RoomItemId>>;
    }
  | {
      changeType: "teleport";
      gameState: GameState<RoomId>;
      // infer RoomItemId from the playable item - could take a room parameter too to infer this from
      playableItem?: PlayableItem<CharacterName, NoInfer<RoomId>, RoomItemId>;
      toRoomId: NoInfer<RoomId>;
      sourceItem: ItemInPlay<
        "teleporter",
        NoInfer<RoomId>,
        NoInfer<RoomItemId>
      >;
    };

/**
 * of the portals in a room leading back down (or up), the one a floor (or
 * ceiling) portal arrives at: its link's sub-room's, else the only one
 */
const verticalDestinationPortal = <
  RoomId extends string,
  RoomItemId extends string,
>(
  /**
   * the destination room's portals leading back the other way
   */
  returningPortals: ItemInPlay<"portal", RoomId, RoomItemId>[],
  sourcePortal: ItemInPlay<"portal", RoomId, RoomItemId>,
  toRoom: RoomState<RoomId, RoomItemId>,
): ItemInPlay<"portal", RoomId, RoomItemId> | undefined => {
  const {
    config: { toSubRoom },
  } = sourcePortal;
  if (toSubRoom !== undefined) {
    const subRoomPortal = returningPortals.find(
      ({ config: { subRoom } }) => subRoom === toSubRoom,
    );
    if (subRoomPortal === undefined) {
      throw new Error(
        `portal ${sourcePortal.id} leads to sub-room "${toSubRoom}" of room ${toRoom.id}, which has no portal leading back`,
      );
    }
    return subRoomPortal;
  }
  if (returningPortals.length > 1) {
    throw new Error(
      `portal ${sourcePortal.id} names no sub-room of room ${toRoom.id}, which has ${returningPortals.length} portals leading back`,
    );
  }
  const [onlyPortal] = returningPortals;
  return onlyPortal;
};

const findDestinationPortal = <
  RoomId extends string,
  RoomItemId extends string,
>(
  // TODO: this is wrong! there is no reason why both rooms would have the same RoomItemId type!
  toRoom: RoomState<RoomId, RoomItemId>,
  fromRoom: RoomState<RoomId, RoomItemId>,
  {
    changeType,
    sourceItem: sourcePortal,
  }: ChangeCharacterRoomOptions<RoomId, RoomItemId> & {
    changeType: "level-select" | "portal";
  },
): ItemInPlay<"portal", RoomId, RoomItemId> | undefined => {
  switch (changeType) {
    case "portal": {
      const returningPortals = roomItemsIterable(toRoom.items).filter(
        (i): i is ItemInPlay<"portal", RoomId, RoomItemId> =>
          i.type === "portal" &&
          i.config.toRoom === fromRoom.id &&
          (sourcePortal.config.toItemId === undefined ||
            i.jsonItemId === sourcePortal.config.toItemId) &&
          // portal is going in the opposite direction - see for example the double-door transition
          // between #safari6triple and #safari7
          xyzEqual(
            scaleXyz(sourcePortal.config.direction, -1),
            i.config.direction,
          ),
      );
      const isVertical = sourcePortal.config.direction.z !== 0;
      if (!isVertical) {
        return returningPortals.next().value;
      }
      return verticalDestinationPortal(
        returningPortals.toArray(),
        sourcePortal,
        toRoom,
      );
    }

    case "level-select":
      return (
        roomItemsIterable(toRoom.items).find(
          (i): i is ItemInPlay<"portal", RoomId, RoomItemId> =>
            i.type === "portal" &&
            // find a door coming from the right room (if the level select was from
            // an adjacent room - this is not guaranteed) but makes clicking through
            // rooms less confusing
            i.config.toRoom === fromRoom.id &&
            // horizontal portal (ie, not floor/ceiling)
            i.config.direction.z === 0,
          // fall back to horizontal/vertical portal:
        ) ??
        // find a door in the right direction:
        roomItemsIterable(toRoom.items).find(
          (i): i is ItemInPlay<"portal", RoomId, RoomItemId> =>
            i.type === "portal" &&
            // any horizontal portal (ie, not floor/ceiling)
            i.config.direction.z === 0,
          // fall back to horizontal/vertical portal:
        ) ??
        roomItemsIterable(toRoom.items).find(
          (i): i is ItemInPlay<"portal", RoomId, RoomItemId> =>
            i.type === "portal" &&
            // any ceiling portal - the floor would mean falling
            // instantly out of the room
            i.config.direction.z > 0,
        ) ??
        // fall back to any portal:
        roomItemsIterable(toRoom.items).find((i) => i.type === "portal")
      );

    default:
      changeType satisfies never;
  }
};

type DestinationItem<RoomId extends string, RoomItemId extends string> =
  undefined | UnionOfAllItemInPlayTypes<RoomId, RoomItemId>;

/**
 * Heels, if carrying the teleporter that couldn't be found in the room, since
 * a carried item isn't in the room's items
 */
const heelsCarryingLandingTeleporter = <
  RoomId extends string,
  RoomItemId extends string,
>(
  toRoom: RoomState<RoomId, RoomItemId>,
  reason: UnresolvableLandingReason,
  toItemId: string | undefined,
): DestinationItem<RoomId, RoomItemId> => {
  if (reason === "ambiguous") {
    return undefined;
  }
  const heels = toRoom.items["heels" as RoomItemId] as
    PlayableItem<"heels", RoomId, RoomItemId> | undefined;
  if (heels === undefined || heels.state.carrying === null) {
    return undefined;
  }
  const carryingLanding =
    reason === "missingItem" ?
      heels.state.carrying.id === toItemId
    : heels.state.carrying.type === "portableTeleporter";
  return carryingLanding ? heels : undefined;
};

/**
 * @returns the position, moved in xy (not z) to be inside the footprint
 */
const clampedXyIntoFootprint = <
  RoomId extends string,
  RoomItemId extends string,
>(
  position: Xyz,
  playableItem: PlayableItem<CharacterName, RoomId, RoomItemId>,
  footprint: XyzBox,
): Xyz => {
  const { xd: playableWidth, yd: playableDepth } = playableItem.state.box;
  return {
    x: Math.max(
      footprint.x,
      Math.min(position.x, footprint.x + footprint.xd - playableWidth),
    ),
    y: Math.max(
      footprint.y,
      Math.min(position.y, footprint.y + footprint.yd - playableDepth),
    ),
    z: position.z,
  };
};

const findTeleporterDestinationPosition = <
  RoomId extends string,
  RoomItemId extends string,
>(
  sourceItem: ItemInPlay<"teleporter", RoomId, RoomItemId>,
  toRoom: RoomState<RoomId, RoomItemId>,
  /** the character's position relative to the top of the source teleporter */
  positionRelativeToSourcePortal: Xyz,
  playableItem: PlayableItem<CharacterName, RoomId, RoomItemId>,
): undefined | Xyz => {
  const { state } = sourceItem;

  const s = state as AllUnionFields<typeof state>;

  const landing = resolveTeleporterLanding<RoomItemId>(
    s,
    roomItemsIterable(toRoom.items)
      .filter(isTeleporter)
      .map(({ id }) => id),
    (itemId): itemId is RoomItemId => itemId in toRoom.items,
    toRoom.items[sourceItem.id] === sourceItem ? sourceItem.id : undefined,
  );

  const destinationItem: DestinationItem<RoomId, RoomItemId> =
    landing.type === "item" ?
      toRoom.items[landing.itemId]
    : heelsCarryingLandingTeleporter(toRoom, landing.reason, s.toItemId);

  if (destinationItem === undefined) {
    console.warn(
      `teleporter ${sourceItem.id} can't land in destination room ${toRoom.id}`,
    );
    return undefined;
  }

  const {
    state: { box: destinationBox },
  } = destinationItem;

  const unclamped = addXyz(
    destinationBox,
    { z: destinationBox.zd },
    positionRelativeToSourcePortal,
  );

  return clampedXyIntoFootprint(unclamped, playableItem, destinationBox);
};

/**
 * for when we're sure a room transition is taking place - make the move
 */
const changeRoom = <RoomId extends string, RoomItemId extends string>(
  leavingRoom: RoomState<RoomId, RoomItemId>,
  toRoom: RoomState<RoomId, RoomItemId>,
  playableItem: PlayableItem<CharacterName, RoomId, RoomItemId>,
  gameState: GameState<RoomId>,
  atPosition: Xyz,
) => {
  deleteItemFromRoom({ room: leavingRoom, item: playableItem });
  addItemToRoom({ room: toRoom, item: playableItem, atPosition });
  gameState.characterRooms[playableItem.id as CharacterName] = toRoom;
  if (toRoom !== leavingRoom) {
    // entered part way through a frame, so the room we are going to
    // now has a frame start at this time
    toRoom.roomFrameStartTime = toRoom.roomTime;
  }
};

// back off one square, and push iteratively/ progressively into the room
// by small steps:
const backOffAndPushLength = blockSizePx.x;

/**
 * when entering a room, there could be obstructions in the way. Move out of the room, and incrementally
 * back to the intended position over a series of frames to allow pushing by several small amounts, which
 * is more accurate than spawning already inside an item, and needing a large mtv to 'pop' out of it.
 *
 * Without this, it'd probably try to put on top of the item. With it, the item gets pushed in the direction
 * of travel into the room
 */
const backOffAndPushBack = <RoomId extends string, RoomItemId extends string>(
  playableItem: PlayableItem<CharacterName, RoomId, RoomItemId>,
  portalDirectionXy: Xyz,
  gameState: GameState<RoomId>,
  toRoom: RoomState<RoomId, RoomItemId>,
) => {
  updateItemPosition(
    toRoom,
    playableItem,
    addXyz(
      playableItem.state.box,
      scaleXyz(portalDirectionXy, backOffAndPushLength),
    ),
  );
  moveItemInSteps({
    subjectItem: playableItem,
    posDelta: scaleXyz(portalDirectionXy, -backOffAndPushLength),
    gameState,
    room: toRoom,
    deltaMS: 16, //fiction
    forceful: true,
    // don't handle any touches, otherwise would collide with the portal
    handleTouches: false,
  });
};

/**
 * @returns the room the character is in after the call, or undefined if the character is not
 * in any room (eg game over). When playableItem is provided, the return is always defined.
 */
export function changeCharacterRoom<
  RoomId extends string,
  RoomItemId extends string,
>(
  changeCharacterRoomOptions: Merge<
    ChangeCharacterRoomOptions<RoomId, RoomItemId>,
    { playableItem: PlayableItem<CharacterName, NoInfer<RoomId>, RoomItemId> }
  >,
): RoomState<RoomId, RoomItemId>;
export function changeCharacterRoom<
  RoomId extends string,
  RoomItemId extends string,
>(
  changeCharacterRoomOptions: ChangeCharacterRoomOptions<RoomId, RoomItemId>,
): RoomState<RoomId, RoomItemId> | undefined;
export function changeCharacterRoom<
  RoomId extends string,
  RoomItemId extends string,
>(
  changeCharacterRoomOptions: ChangeCharacterRoomOptions<RoomId, RoomItemId>,
): RoomState<RoomId, RoomItemId> | undefined {
  const {
    gameState,
    toRoomId,
    changeType,
    sourceItem,
    playableItem = selectCurrentPlayableItem(gameState),
  } = changeCharacterRoomOptions;

  if (playableItem === undefined) {
    return undefined;
  }

  /** TODO: @knownRoomIds - remove casts */
  const leavingRoom = gameState.characterRooms[
    playableItem.id as CharacterName
    // TODO: this cast is a bit off - 2/3 rooms are in scope here and not reason for them to have the same RoomItemId type
  ] as RoomState<RoomId, RoomItemId>;

  if (leavingRoom === undefined) {
    throw new Error(`${playableItem.id} is not in a room on the gameState`);
  }

  if (toRoomId === leavingRoom.id && changeType !== "teleport") {
    throw new Error(
      `Can't move ${playableItem.id} to the same room "${toRoomId}"`,
    );
  }

  let positionRelativeToSourcePortal: Xyz;

  switch (changeType) {
    case "portal": {
      const {
        config: { relativePoint },
        state: { box: portalPosition },
      } = sourceItem;

      positionRelativeToSourcePortal = subXyz(
        playableItem.state.box,
        addXyz(portalPosition, relativePoint),
      );
      break;
    }
    case "teleport": {
      const {
        state: {
          box: { zd: teleporterHeight, ...teleporterPosition },
        },
      } = sourceItem;
      positionRelativeToSourcePortal = subXyz(
        playableItem.state.box,
        // should be relative to the top of the teleporter:
        addXyz(teleporterPosition, { z: teleporterHeight }),
      );
      break;
    }
    case "level-select":
      positionRelativeToSourcePortal = { x: 0, y: 0, z: 0 };
      break;
    default:
      changeType satisfies "never";
      throw new Error();
  }

  const otherCharacterLoadedRoom =
    playableItem.type === "headOverHeels" ?
      // if in symbiosis, there is no other player so no other player's room:
      undefined
    : /** TODO: @knownRoomIds - remove casts */
      (gameState.characterRooms[
        otherIndividualCharacterName(playableItem.id as IndividualCharacterName)
        // TODO: this cast is a bit off - 2/3 rooms are in scope here and not reason for them to have the same RoomItemId type
      ] as RoomState<RoomId, RoomItemId>);

  const storeState = store.getState();
  const campaign = selectCurrentCampaign(storeState);
  const toRoomJson = campaign.rooms[toRoomId] as RoomJson<RoomId, RoomItemId>;
  if (toRoomJson === undefined) {
    throw new Error(`room ${toRoomId} does not exist in campaign`);
  }
  const isSameRoomTransport = leavingRoom.id === toRoomId;
  const toRoom: RoomState<RoomId, RoomItemId> =
    isSameRoomTransport ? leavingRoom
      // special case of staying in the same room (ie a teleporter to the same room)
    : otherCharacterLoadedRoom?.id === toRoomId ? otherCharacterLoadedRoom
    : (loadRoom({
        roomId: toRoomId,
        roomJson: toRoomJson,
        roomPickupsCollected: selectRoomPickupsCollected(storeState, toRoomId),
        scrollsRead: storeState.gameInPlay.gameInPlay.scrollsRead,
        planetsLiberated: storeState.gameInPlay.gameInPlay.planetsLiberated,
        userSettings: storeState.userSettings.userSettings,
        previousRoomPlanet: leavingRoom.planet,
      }) as RoomState<RoomId, RoomItemId>);

  // heels can't carry items to different rooms:
  const heelsAbilities = selectHeelsAbilities(playableItem);
  if (!isSameRoomTransport && heelsAbilities !== undefined) {
    const { carrying } = heelsAbilities;
    if (carrying !== null) {
      // heels was carrying something - drop it
      // this usually doesn't matter since the room is about to be unloaded from memory
      // anyway,  but it could matter if the other character is in the room, keeping
      // it from being unloaded. We don't worry about if there is space for the item
      // since it will replace the space the player is in when they are deleted
      // from the room:
      addItemToRoom({
        room: leavingRoom,
        item: carrying,
        atPosition: playableItem.state.box,
      });
      heelsAbilities.carrying = null;
    }
  }

  // latent movement does not apply outside of the room it was given in:
  playableItem.state.latentMovement = [];
  // carried speed is timed in the old room's time:
  playableItem.state.liftVel = { z: 0, atRoomTime: neverTime };
  // collisions are timed in the old room's time, and were with its items:
  playableItem.state.collidedWith = {
    roomTime: neverTime,
    by: emptyObject as Record<RoomItemId, true>,
  };
  // previous standing on (from the old room) no longer applies:
  playableItem.state.previousStandingOnItemId = null;
  playableItem.state.standingOnUntilRoomTime = neverTime;
  playableItem.state.stoodOnUntilRoomTime = neverTime;

  // hush puppies vanish the moment head enters:
  if (playableItem.type === "head" || playableItem.type === "headOverHeels") {
    removeHushPuppiesFromRoom(toRoom);
  }

  // remove the character from the new room if they're already there - this only really happens
  // if the room is their starting room (so they're in it twice since they appear in the starting room
  // by default):
  if (!isSameRoomTransport && toRoom.items[playableItem.id] !== undefined) {
    deleteItemFromRoom({ room: toRoom, item: playableItem });
  }

  // character is in the room, now let's update some of their state before the physics starts ticking again:
  if (changeCharacterRoomOptions.changeType === "teleport") {
    const positionInDestinationRoom = findTeleporterDestinationPosition(
      changeCharacterRoomOptions.sourceItem,
      toRoom,
      positionRelativeToSourcePortal,
      playableItem,
    );
    if (positionInDestinationRoom === undefined) {
      // teleporting can fail - eg, a portable teleporter could have been pushed out of
      // the floor of a room. In this case, don't move the player
    } else {
      // go ahead and move to the new room+position
      changeRoom(
        leavingRoom,
        toRoom,
        playableItem,
        gameState,
        positionInDestinationRoom,
      );
    }
  } else {
    // find the door (etc) in the new room to enter in:
    const destinationPortal = findDestinationPortal<RoomId, RoomItemId>(
      toRoom,
      leavingRoom,
      changeCharacterRoomOptions,
    );

    if (log) {
      console.log(
        "putting",
        playableItem.id,
        "into",
        toRoomId,
        "at portal",
        destinationPortal,
        "because",
        changeType,
        "sourceportal id=",
        sourceItem?.id,
        "sourceportal=",
        sourceItem,
      );
    }

    if (destinationPortal === undefined) {
      if (changeCharacterRoomOptions.changeType === "level-select") {
        // level selecting (cheating) into a room with no portals.
        // Could be the final room, but could also in theory be a room with only teleporters
        // to access (don't think there are any in the original game though)
        // not much to go off so choose a random spot that's likely to not collide:
        changeRoom(
          leavingRoom,
          toRoom,
          playableItem,
          gameState,
          blockXyzToFineXyz({ x: 1, y: 1, z: 8 }),
        );
      } else {
        // we're not level selecting, there is really a bug in the campaign topology
        throw new Error(
          `trying to move ${playableItem.id} from ${leavingRoom.id} --to-> ${toRoomId} but no destination portal found to locate with`,
        );
      }
    } else {
      const unclampedPosition = addXyz(
        destinationPortal.state.box,
        destinationPortal.config.relativePoint,
        positionRelativeToSourcePortal,
        // an extra boost of one block when travelling up - this is because the room above won't have a floor
        // so the player needs to stand on a block, which is one block high, and they need to get up on top of it
        changeType === "portal" && sourceItem.config.direction.z > 0 ?
          {
            z: blockSizePx.z,
            // *
            // (playableItem.type === "headOverHeels" ?
            //   // headOverHeels is taller, so they hit the ceiling portal earlier (bookworld28 -> bookworld29) so they need
            //   // two extra blocks of height. Actually, bw28/29 is a heads room, but the same principle should apply
            //   // and there's no known case where this is needed - left commented just in case
            //   2
            // : 1),
          }
        : {},
      );
      const {
        config: { direction: portalDirection },
      } = destinationPortal;
      const newPosition =
        // a floor or ceiling can be smaller than the one passed through:
        portalDirection.z !== 0 ?
          clampedXyIntoFootprint(
            unclampedPosition,
            playableItem,
            destinationPortal.state.box,
          )
        : unclampedPosition;
      changeRoom(leavingRoom, toRoom, playableItem, gameState, newPosition);

      if (
        // portal is horizontal (door) - not up or down (floor/ceiling)
        portalDirection.z === 0
      ) {
        // automatically walk forward a short way in the new room to put character properly
        // inside the room (this doesn't happen for entering a room via teleporting or falling/climbing
        //  - only doors)
        playableItem.state.autoWalk = true;

        // face the character the way they should have walked through the portal - this
        // is usually a no-op since they had to be walking that way to get through, but
        // it is possible they were pushed through and the autowalk needs to go in
        // the right direction
        playableItem.state.facing = playableItem.state.visualFacingVector =
          scaleXyz(portalDirection, -1);

        if (playableItem.state.action === "idle") {
          playableItem.state.action = "moving";
        }

        backOffAndPushBack(playableItem, portalDirection, gameState, toRoom);

        // play a door sound:
        const { planet } = toRoomJson;
        const scenerySpecificDoorSoundId = `${planet}Door`;
        addItemToRoom({
          room: toRoom,
          item: createRoomEntrySound({
            id: `doorEntry/${gameState.gameTime}` as RoomItemId,
            soundId:
              isSoundId(scenerySpecificDoorSoundId) ?
                scenerySpecificDoorSoundId
              : "door",
            noSoundPan: false,
            gain: planet === "moonbase" ? 0.3 : 1,
          }),
          atPosition: playableItem.state.box,
        });
      }
    }
  }

  if (log) {
    const collisionInDestinationRoom = findCollisionBoxWithIndex(
      playableItem.state.box,
      toRoom[roomSpatialIndexKey],
      (item) =>
        item.type !== "portal" && !item[itemBehaviourKey].isNonSolid(item),
      playableItem,
    );
    if (collisionInDestinationRoom !== undefined) {
      console.warn(
        "on entering room",
        toRoomId,
        "character",
        playableItem.id,
        "at",
        playableItem.state.box,
        "collides with (at least one; only first is shown) non-portal item:",
        collisionInDestinationRoom,
      );
    }
  }

  if (!isSameRoomTransport) {
    gameState.entryState[playableItem.id as CharacterName] =
      entryState(playableItem);
  }

  // delete entry states that no longer apply:
  if (playableItem.id === "headOverHeels") {
    // both players are now in a different room (in symbiosis) so their old
    // entry states are no longer relevant:
    delete gameState.entryState.head;
    delete gameState.entryState.heels;
  } else {
    // individual character moving out of the room:
    // there may be an issue here if it leaves the character that didn't move
    // into the new room without an entrystate.
    if (
      !gameState.entryState[
        /** TODO: @knownRoomIds - remove casts */
        otherIndividualCharacterName(playableItem.id as IndividualCharacterName)
      ]
    ) {
      gameState.entryState[
        /** TODO: @knownRoomIds - remove casts */
        otherIndividualCharacterName(playableItem.id as IndividualCharacterName)
      ] = gameState.entryState.headOverHeels;
    }
    delete gameState.entryState.headOverHeels;
  }

  store.dispatch(roomExplored(toRoomId));
  store.dispatch(
    characterRoomChange({ characterName: playableItem.type, roomId: toRoomId }),
  );
  // good time to save:
  store.dispatch(saveGameThunk(gameState));

  return toRoom;
}
