import { entries } from "../../../../utils/entries";
import { reachableNodes } from "../../../../utils/graph/reachableNodes";
import type { RoomGraph } from "../../../map/roomGridPositions";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { iterateRoomJsonItemsWithIds } from "../../../RoomJsonItemIterators";

/** the rooms a player (head, heels or joined) starts in */
export const startRoomIds = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
): Set<RoomId> => {
  const starts = new Set<RoomId>();
  for (const [roomId, room] of entries(campaign.rooms)) {
    if (iterateRoomJsonItemsWithIds(room.items, "player").some(() => true)) {
      starts.add(roomId);
    }
  }
  return starts;
};

/**
 * every room reachable from the start rooms by walking the graph's edges
 * (directed - a one-way door is a dead end). The graph already includes every
 * kind of edge (doors, above/below, sub-rooms, teleporters), so "all edges"
 * reachability falls out of a plain graph walk.
 */
export const reachableRoomIds = <RoomId extends string>(
  graph: RoomGraph<RoomId>,
  starts: ReadonlySet<RoomId>,
): Set<RoomId> => {
  const startNodes = graph.nodes.filter((node) => starts.has(node.roomId));
  const reached = new Set<RoomId>();
  for (const node of reachableNodes(graph, startNodes)) {
    reached.add(node.roomId);
  }
  return reached;
};
