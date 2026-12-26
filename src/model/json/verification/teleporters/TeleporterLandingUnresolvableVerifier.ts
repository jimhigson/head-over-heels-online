import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import { allTeleporters, teleporterLanding } from "../helpers/teleporterTarget";

type TeleporterLandingUnresolvable<RoomId extends string> = {
  roomId: RoomId;
  teleporterId: string;
  targetRoom: RoomId;
};

/**
 * a teleporter that names neither a position nor an item to land on, in a
 * destination room without exactly one teleporter to land on instead
 */
export class TeleporterLandingUnresolvableVerifier<
  RoomId extends string,
> implements CampaignVerifier<TeleporterLandingUnresolvable<RoomId>, RoomId> {
  readonly verifierName = "Teleporter has nowhere to land";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<TeleporterLandingUnresolvable<RoomId>, RoomId>
  > {
    for (const { roomId, teleporterId, teleporter } of allTeleporters(
      campaign,
    )) {
      const target = teleporterLanding(
        campaign,
        roomId,
        teleporterId,
        teleporter.config,
      );
      if (
        target === undefined ||
        target.landing.type !== "unresolvable" ||
        // a named item that is missing has its own verifier:
        target.landing.reason === "missingItem"
      ) {
        continue;
      }
      const { targetRoom } = target;
      yield {
        severity: "error",
        roomId,
        itemIds: [teleporterId],
        msg:
          target.landing.reason === "noTeleporter" ?
            `Teleporter ‘${itemIdMd(teleporterId)}’ in ‘${valueMd(roomId)}’ leads to ‘${valueMd(targetRoom)}’, which has no teleporter to land on`
          : `Teleporter ‘${itemIdMd(teleporterId)}’ in ‘${valueMd(roomId)}’ leads to ‘${valueMd(targetRoom)}’, which has several teleporters - set which to land on`,
        fixable: false,
        fixText: `Where to land needs choosing by hand: set a toItemId or toPosition`,
        issueData: { roomId, teleporterId, targetRoom },
        verifier: this,
      };
    }
  }
  fix = notAutoFixable;
}
