import type { DirectionZ } from "../../../../utils/vectors/vectors";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import { verticalLinks } from "../helpers/verticalLinks";

type VerticalLinkCollision<RoomId extends string> = {
  roomId: RoomId;
  direction: DirectionZ;
  targetRoom: RoomId;
  cellIds: string[];
};

/** B9: two or more sub-rooms of a room link to the same place above/below */
export class VerticalLinkCollisionVerifier<
  RoomId extends string,
> implements CampaignVerifier<VerticalLinkCollision<RoomId>, RoomId> {
  readonly verifierName = "Sub-rooms share a vertical target";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<VerticalLinkCollision<RoomId>, RoomId>
  > {
    const groups = new Map<string, VerticalLinkCollision<RoomId>>();
    for (const { roomId, cellId, direction, link } of verticalLinks(campaign)) {
      const key = `${roomId}|${direction}|${link.room}|${link.subRoom ?? ""}`;
      const group = groups.get(key) ?? {
        roomId,
        direction,
        targetRoom: link.room,
        cellIds: [],
      };
      group.cellIds.push(cellId);
      groups.set(key, group);
    }
    for (const group of groups.values()) {
      if (group.cellIds.length < 2) {
        continue;
      }
      yield {
        severity: "error",
        itemIds: [],
        roomId: group.roomId,
        msg: `Sub-rooms ${group.cellIds.map((cellId) => `‘${valueMd(cellId)}’`).join(", ")} of ‘${valueMd(group.roomId)}’ all link ${valueMd(group.direction)} to the same place in ‘${valueMd(group.targetRoom)}’`,
        fixable: false,
        fixText: `Give each sub-room of ‘${group.roomId}’ a distinct ${group.direction} target`,
        issueData: {
          roomId: group.roomId,
          direction: group.direction,
          targetRoom: group.targetRoom,
          cellIds: group.cellIds,
        },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
