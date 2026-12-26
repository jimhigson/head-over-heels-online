import { addXyz, type Xyz } from "../../../../utils/vectors/vectors";
import type { RoomGraph, RoomNode } from "../../../map/roomGridPositions";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";

type MapGeometryIssue<RoomId extends string> = {
  roomId: RoomId;
  itemId?: string;
};

const positionKey = (position: Xyz): string =>
  `${position.x},${position.y},${position.z}`;

const cellLabel = <RoomId extends string>(node: RoomNode<RoomId>): string =>
  node.subRoomId === "*" ?
    `‘${node.roomId}’`
  : `‘${node.roomId}’ sub-room ‘${node.subRoomId}’`;

/**
 * a cell's label as it shows in a message, its ids marked up
 */
const cellLabelMd = <RoomId extends string>(node: RoomNode<RoomId>): string =>
  node.subRoomId === "*" ?
    `‘${valueMd(node.roomId)}’`
  : `‘${valueMd(node.roomId)}’ sub-room ‘${valueMd(node.subRoomId)}’`;

/**
 * Euclidean map-geometry check, over the room graph. Within each subgraph
 * (a connected piece of the layout):
 * - no two cells may share a grid position (an overlap);
 * - every spatial edge (door / above-below / sub-room / NCR) must place its two
 *   ends exactly that one step apart.
 * An edge whose two ends fall in different subgraphs can't be laid out
 * adjacently at all, so it's an error too. Teleporters impose no adjacency and
 * are ignored. Detection only.
 */
export class MapGeometryVerifier<
  RoomId extends string,
> implements CampaignVerifier<MapGeometryIssue<RoomId>, RoomId> {
  readonly verifierName = "Inconsistent map geometry";
  *check(
    _campaign: OptionallyNamedCampaign<RoomId>,
    graph: RoomGraph<RoomId>,
  ): Generator<CampaignVerificationIssue<MapGeometryIssue<RoomId>, RoomId>> {
    // overlaps: cells sharing a grid position within their subgraph
    const byPosition = new Map<string, RoomNode<RoomId>[]>();
    for (const node of graph.nodes) {
      const key = `${node.subgraph}|${positionKey(node.gridPosition)}`;
      const cells = byPosition.get(key) ?? [];
      cells.push(node);
      byPosition.set(key, cells);
    }
    for (const cells of byPosition.values()) {
      if (cells.length < 2) {
        continue;
      }
      const [first] = cells;
      yield {
        severity: "error",
        itemIds: [],
        roomId: first.roomId,
        msg: `${cells.map(cellLabelMd).join(" and ")} occupy the same position on the map grid`,
        fixable: false,
        fixText: `Give ${cells.map(cellLabel).join(" and ")} distinct map positions`,
        issueData: { roomId: first.roomId },
        verifier: this,
      };
    }

    // consistency: spatial edges must agree with the positions
    for (const {
      from,
      to,
      annotation: edge,
    } of graph.iterateAnnotatedEdges()) {
      if (edge.kind === "teleporter") {
        // teleporters impose no adjacency
        continue;
      }
      const itemId = edge.viaItemId;
      if (from.subgraph !== to.subgraph) {
        yield {
          severity: "error",
          roomId: from.roomId,
          itemIds: itemId === undefined ? [] : [itemId],
          msg: `The ${valueMd(edge.kind)} link from ${cellLabelMd(from)} to ${cellLabelMd(to)} can't be placed adjacently - the two rooms end up in different parts of the map`,
          fixable: false,
          fixText: `Connect ${cellLabel(from)} and ${cellLabel(to)} into one consistent map layout`,
          issueData: {
            roomId: from.roomId,
            ...(itemId !== undefined ? { itemId } : {}),
          },
          verifier: this,
        };
        continue;
      }
      if (edge.vector === undefined) {
        continue;
      }
      const expected = addXyz(from.gridPosition, edge.vector);
      if (
        expected.x === to.gridPosition.x &&
        expected.y === to.gridPosition.y &&
        expected.z === to.gridPosition.z
      ) {
        continue;
      }
      yield {
        severity: "error",
        roomId: from.roomId,
        itemIds: itemId === undefined ? [] : [itemId],
        msg: `The ${valueMd(edge.kind)} link from ${cellLabelMd(from)} to ${cellLabelMd(to)} doesn't match where they sit on the map grid`,
        fixable: false,
        fixText: `Make ${cellLabel(from)} and ${cellLabel(to)} consistent on the map (their ${edge.kind} link disagrees with their grid positions)`,
        issueData: {
          roomId: from.roomId,
          ...(itemId !== undefined ? { itemId } : {}),
        },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
