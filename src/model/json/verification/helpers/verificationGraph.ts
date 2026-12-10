import { keys } from "../../../../utils/entries";
import { Graph } from "../../../../utils/graph/Graph";
import {
  type RoomGraph,
  roomGridPositions,
} from "../../../map/roomGridPositions";
import type { OptionallyNamedCampaign } from "../../../modelTypes";

/**
 * the whole-campaign room graph the verifiers run against: positions for every
 * room (`totalGraph`) plus the edges with types between them. Built once per campaign
 * and handed to every verifier.
 */
export const verificationGraph = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
): RoomGraph<RoomId> => {
  const [seedRoomId] = keys(campaign.rooms);
  if (seedRoomId === undefined) {
    return new Graph(true);
  }
  return roomGridPositions({
    campaign,
    roomId: seedRoomId,
    totalGraph: true,
    skipMissingRooms: true,
  });
};
