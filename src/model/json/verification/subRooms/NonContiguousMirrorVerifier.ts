import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { roomNonContiguousRelationship } from "../../../RoomJson";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import { subRoomCells } from "../helpers/verticalLinks";

type NonContiguousMirror<RoomId extends string> = {
  roomId: RoomId;
  cellId: string;
  withRoom: RoomId;
};

/**
 * a sub-room's `nonContiguousRelationship` that the partner doesn't mirror
 * (no inverse relationship, or a `gridOffset` that isn't negated). Map-layout
 * only, so a warning.
 */
export class NonContiguousMirrorVerifier<
  RoomId extends string,
> implements CampaignVerifier<NonContiguousMirror<RoomId>, RoomId> {
  readonly verifierName = "Non-contiguous link not mirrored";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<NonContiguousMirror<RoomId>, RoomId>> {
    for (const { roomId, cellId, cell } of subRoomCells(campaign)) {
      const relationship = cell.nonContiguousRelationship;
      if (relationship === undefined) {
        continue;
      }
      const withRoom = relationship.with.room;
      const issueData = { roomId, cellId, withRoom };
      if (!(withRoom in campaign.rooms)) {
        yield {
          severity: "warning",
          itemIds: [],
          roomId,
          msg: `‘${valueMd(roomId)}’ has a non-contiguous relationship with ‘${valueMd(withRoom)}’, which isn't a room in this campaign`,
          fixable: false,
          fixText: `Point the relationship of ‘${roomId}’ at a real room`,
          issueData,
          verifier: this,
        };
        continue;
      }
      const partner = roomNonContiguousRelationship(
        campaign.rooms[withRoom],
        relationship.with.subRoom,
      );
      const offset = relationship.gridOffset;
      const mirrored =
        partner !== undefined &&
        partner.with.room === roomId &&
        partner.gridOffset.x === -offset.x &&
        partner.gridOffset.y === -offset.y &&
        partner.gridOffset.z === -offset.z;
      if (mirrored) {
        continue;
      }
      yield {
        severity: "warning",
        itemIds: [],
        roomId,
        msg: `‘${valueMd(roomId)}’ has a non-contiguous relationship with ‘${valueMd(withRoom)}’ that isn't mirrored back`,
        fixable: false,
        fixText: `Add the mirrored relationship (with the gridOffset negated) on ‘${withRoom}’`,
        issueData,
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
