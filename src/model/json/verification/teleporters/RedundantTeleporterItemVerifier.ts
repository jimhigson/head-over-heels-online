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

type RedundantTeleporterItem<RoomId extends string> = {
  roomId: RoomId;
  teleporterId: string;
  targetRoom: RoomId;
};

/**
 * when a teleporter's `toItemId` just names the single teleporter the link would
 * fall back to anyway, returns the (existing) target room; otherwise undefined.
 */
const redundantTarget = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
  fromRoom: RoomId,
  teleporterId: string,
  config: TeleporterConfig<RoomId>,
): RoomId | undefined => {
  const toItemId = teleporterToItemId(config);
  if (toItemId === undefined) {
    return undefined;
  }
  // only the destination, so it lands by default:
  const destinationOnly = { toRoom: config.toRoom };
  const target = teleporterLanding(
    campaign,
    fromRoom,
    teleporterId,
    destinationOnly,
  );
  return target?.landing.type === "item" && target.landing.itemId === toItemId ?
      target.targetRoom
    : undefined;
};

/** A8: a teleporter `toItemId` that just names the destination's only teleporter */
export class RedundantTeleporterItemVerifier<
  RoomId extends string,
> implements CampaignVerifier<RedundantTeleporterItem<RoomId>, RoomId> {
  readonly verifierName = "Redundant teleporter toItemId";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<RedundantTeleporterItem<RoomId>, RoomId>
  > {
    for (const { roomId, teleporterId, teleporter } of allTeleporters(
      campaign,
    )) {
      const targetRoom = redundantTarget(
        campaign,
        roomId,
        teleporterId,
        teleporter.config,
      );
      if (targetRoom === undefined) {
        continue;
      }
      yield {
        severity: "warning",
        roomId,
        itemIds: [teleporterId],
        msg: `Teleporter ‘${itemIdMd(teleporterId)}’ in ‘${valueMd(roomId)}’ sets a toItemId, but ‘${valueMd(targetRoom)}’ has a single teleporter so it's unnecessary`,
        fixable: true,
        fixText: `Remove the redundant toItemId from teleporter ‘${teleporterId}’ in ‘${roomId}’`,
        issueData: { roomId, teleporterId, targetRoom },
        verifier: this,
      };
    }
  }
  fix(
    campaign: OptionallyNamedCampaign<RoomId>,
    { roomId, teleporterId }: RedundantTeleporterItem<RoomId>,
  ): OptionallyNamedCampaign<RoomId> {
    const teleporter = campaign.rooms[roomId].items[teleporterId];
    if (
      teleporter.type !== "teleporter" ||
      redundantTarget(campaign, roomId, teleporterId, teleporter.config) ===
        undefined
    ) {
      throw new Error(
        `cannot auto-fix teleporter ‘${teleporterId}’ in ‘${roomId}’: its toItemId isn't redundant`,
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
