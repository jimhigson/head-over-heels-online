import type { EmptyObject } from "type-fest";

import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { exitGameRoomId } from "../../ItemConfigMap";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { allDoors } from "../helpers/doorPartner";
import { valueMd } from "../helpers/messageMarkdown";

/**
 * no door leads to `$$final`, so the game can never be finished.
 * Campaign-level, so no `roomId`.
 */
export class MissingExitVerifier<
  RoomId extends string,
> implements CampaignVerifier<EmptyObject, RoomId> {
  readonly verifierName = "Missing exit";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<EmptyObject, RoomId>> {
    if (
      allDoors(campaign).some(
        ({ door }) => door.config.toRoom === exitGameRoomId,
      )
    ) {
      return;
    }
    yield {
      severity: "error",
      itemIds: [],
      msg: `No door leads to ‘${valueMd(exitGameRoomId)}’, so the game can never be finished`,
      fixable: false,
      fixText: `Assign a door's config.toRoom the special value ‘${exitGameRoomId}’ - this door will end the game`,
      issueData: {},
      verifier: this,
    };
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
