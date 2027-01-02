import type { PlanetName } from "../../../sprites/planets";
import type { DirectionXy4, Xy, Xyz } from "../../../utils/vectors/vectors";
import { addDoorToRoom } from "../../inPlaceMutators/addDoorToRoom";
import { createNewRoom } from "../../inPlaceMutators/createNewRoom";
import {
  type Campaign,
  campaignFormatVersion,
  type IndividualCharacterName,
} from "../../modelTypes";
import {
  type AllRoomSubRoom,
  isWholeRoomSubRooms,
  type RoomJson,
  type SubRoom,
} from "../../RoomJson";
import type { ExitGameRoomId } from "../ItemConfigMap";
import type { JsonItemUnion } from "../JsonItem";
import type {
  CampaignVerificationIssue,
  CampaignVerifier,
} from "./CampaignVerification";
import { verificationGraph } from "./helpers/verificationGraph";
import type { VerifiableCampaign } from "./VerifiableCampaign";

/** a fresh single-cell (or, with `gridPositions`, divided) room with full perimeter walls */
export const newRoom = (
  opts: { size?: Xy; gridPositions?: Xy[] } = {},
): RoomJson<string, string> =>
  createNewRoom<string, string>(
    opts.size ?? { x: 8, y: 8 },
    { hue: "cyan", shade: "basic" },
    "blacktooth",
    opts.gridPositions ?? [{ x: 0, y: 0 }],
  );

/** add a door (cutting the wall) and return its generated id */
export const addDoor = (
  room: RoomJson<string, string>,
  direction: DirectionXy4,
  config: {
    toRoom: ExitGameRoomId | string;
    toItemId?: string;
    toSubRoom?: string;
  },
  position: Xyz = { x: 0, y: 3, z: 0 },
): string =>
  addDoorToRoom<string, string>(room, position, direction, {
    toRoom: config.toRoom,
    ...(config.toItemId !== undefined ? { toItemId: config.toItemId } : {}),
    ...(config.toSubRoom !== undefined ?
      { meta: { toSubRoom: config.toSubRoom } }
    : {}),
  });

/** put an arbitrary json item into a room under `id`, returning the id */
export const addItem = (
  room: RoomJson<string, string>,
  id: string,
  item: JsonItemUnion<string, string>,
): string => {
  room.items[id] = item;
  return id;
};

/** add a player start for a character, returning its generated id */
export const addPlayer = (
  room: RoomJson<string, string>,
  which: IndividualCharacterName,
  position: Xyz = { x: 1, y: 1, z: 0 },
): string =>
  addItem(room, `player_${which}`, {
    type: "player",
    position,
    config: { which },
  });

/** add a crown pickup for a planet, returning its generated id */
export const addCrown = (
  room: RoomJson<string, string>,
  planet: PlanetName,
  position: Xyz = { x: 1, y: 1, z: 0 },
): string =>
  addItem(room, `crown_${planet}`, {
    type: "pickup",
    position,
    config: { gives: "crown", planet },
  });

/**
 * merge a patch (vertical links, non-contiguous relationship) into the single
 * `"*"` cell of an undivided room, creating the whole-room sub-rooms entry
 */
export const setWholeRoomCell = (
  room: RoomJson<string, string>,
  patch: Partial<AllRoomSubRoom<string>>,
): void => {
  const subRooms = room.meta?.subRooms;
  const existing =
    subRooms !== undefined && isWholeRoomSubRooms(subRooms) ?
      subRooms["*"]
    : {};
  room.meta = { ...room.meta, subRooms: { "*": { ...existing, ...patch } } };
};

/**
 * merge a patch into one named cell of an already-divided room (built via
 * `newRoom` with several `gridPositions`, whose cells are keyed "0", "1", …)
 */
export const setSubRoomCell = (
  room: RoomJson<string, string>,
  cellId: string,
  patch: Partial<SubRoom<string>>,
): void => {
  const subRooms = room.meta?.subRooms;
  if (subRooms === undefined || isWholeRoomSubRooms(subRooms)) {
    throw new Error("the room is not divided into sub-rooms");
  }
  Object.assign(subRooms[cellId], patch);
};

export const campaignOf = (
  rooms: Record<string, RoomJson<string, string>>,
): VerifiableCampaign<string> => ({
  formatVersion: campaignFormatVersion,
  locator: {
    // as if loaded from the db, although this fake campaign is only local:
    type: "db",
    campaignName: "test",
    userId: "test",
    version: 0,
  },
  rooms: rooms as Campaign<string>["rooms"],
});

/** materialise a verifier's generator `check` into an array for assertions */
export const runCheck = <TErr>(
  verifier: CampaignVerifier<TErr, string>,
  campaign: VerifiableCampaign<string>,
): CampaignVerificationIssue<TErr, string>[] =>
  verifier.check(campaign, verificationGraph(campaign)).toArray();
