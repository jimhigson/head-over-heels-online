import { produce } from "immer";

import type { OptionallyNamedCampaign } from "../../../modelTypes";
import type {
  CampaignVerificationIssue,
  CampaignVerifier,
} from "../CampaignVerification";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import {
  allTeleporters,
  type TeleporterConfig,
  teleporterLanding,
  teleporterToItemId,
} from "../helpers/teleporterTarget";

type TeleporterTargetInvalid<RoomId extends string> = {
  roomId: RoomId;
  teleporterId: string;
  targetRoom: RoomId;
  toItemId: string;
};

/** whether the teleporter would still land somewhere without its toItemId */
const landsWithoutToItemId = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
  roomId: RoomId,
  teleporterId: string,
  config: TeleporterConfig<RoomId>,
): boolean => {
  // only the destination, so it lands by default:
  const destinationOnly = { toRoom: config.toRoom };
  return (
    teleporterLanding(campaign, roomId, teleporterId, destinationOnly)?.landing
      .type === "item"
  );
};

/**
 * a teleporter whose `toItemId` names an item that doesn't exist in the
 * destination room. Auto-fixable (drop the toItemId) only when the destination
 * has a single teleporter to fall back to.
 */
export class TeleporterTargetInvalidVerifier<
  RoomId extends string,
> implements CampaignVerifier<TeleporterTargetInvalid<RoomId>, RoomId> {
  readonly verifierName = "Teleporter target item missing";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<TeleporterTargetInvalid<RoomId>, RoomId>
  > {
    for (const { roomId, teleporterId, teleporter } of allTeleporters(
      campaign,
    )) {
      const toItemId = teleporterToItemId(teleporter.config);
      const target = teleporterLanding(
        campaign,
        roomId,
        teleporterId,
        teleporter.config,
      );
      if (
        toItemId === undefined ||
        target === undefined ||
        target.landing.type !== "unresolvable" ||
        target.landing.reason !== "missingItem"
      ) {
        continue;
      }
      const { targetRoom } = target;
      const lone = landsWithoutToItemId(
        campaign,
        roomId,
        teleporterId,
        teleporter.config,
      );
      yield {
        severity: "error",
        roomId,
        itemIds: [teleporterId],
        msg: `Teleporter ‘${itemIdMd(teleporterId)}’ in ‘${valueMd(roomId)}’ targets item ‘${itemIdMd(toItemId)}’ in ‘${valueMd(targetRoom)}’, which doesn't exist`,
        fixable: lone,
        fixText:
          lone ?
            `Remove the toItemId — ‘${targetRoom}’ has a single teleporter to land on`
          : `Set a valid toItemId on teleporter ‘${teleporterId}’ in ‘${roomId}’ by hand`,
        issueData: { roomId, teleporterId, targetRoom, toItemId },
        verifier: this,
      };
    }
  }
  fix(
    campaign: OptionallyNamedCampaign<RoomId>,
    {
      roomId,
      teleporterId,
      targetRoom,
      toItemId,
    }: TeleporterTargetInvalid<RoomId>,
  ): OptionallyNamedCampaign<RoomId> {
    const teleporter = campaign.rooms[roomId].items[teleporterId];
    if (
      teleporter.type !== "teleporter" ||
      !(targetRoom in campaign.rooms) ||
      toItemId in campaign.rooms[targetRoom].items ||
      !landsWithoutToItemId(campaign, roomId, teleporterId, teleporter.config)
    ) {
      throw new Error(
        `cannot auto-fix teleporter ‘${teleporterId}’ in ‘${roomId}’: its target isn't unambiguous`,
      );
    }
    return produce(campaign, (draft: OptionallyNamedCampaign<RoomId>) => {
      const draftTeleporter = draft.rooms[roomId].items[teleporterId];
      if (
        (draftTeleporter.type === "teleporter" ||
          draftTeleporter.type === "portableTeleporter") &&
        "toItemId" in draftTeleporter.config
      ) {
        delete draftTeleporter.config.toItemId;
      }
    });
  }
}
