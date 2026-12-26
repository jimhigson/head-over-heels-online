import { entries } from "../../../../utils/entries";
import {
  type IndividualCharacterName,
  individualCharacterNames,
  type OptionallyNamedCampaign,
} from "../../../modelTypes";
import { iterateRoomJsonItemsWithIds } from "../../../RoomJsonItemIterators";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";

type MissingPlayerStart = {
  character: IndividualCharacterName;
};

/**
 * there's no starting room for one of the two characters. Campaign-level, so no
 * `roomId`.
 */
export class MissingPlayerStartVerifier<
  RoomId extends string,
> implements CampaignVerifier<MissingPlayerStart, RoomId> {
  readonly verifierName = "Missing player start";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<MissingPlayerStart, RoomId>> {
    const present = new Set<IndividualCharacterName>();
    for (const [, room] of entries(campaign.rooms)) {
      for (const [, player] of iterateRoomJsonItemsWithIds(
        room.items,
        "player",
      )) {
        present.add(player.config.which);
      }
    }
    for (const character of individualCharacterNames) {
      if (present.has(character)) {
        continue;
      }
      yield {
        severity: "error",
        itemIds: [],
        msg: `There's no starting room for ${valueMd(character)} - the campaign can't begin without it`,
        fixable: false,
        fixText: `Add ${character} somewhere`,
        issueData: { character },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
