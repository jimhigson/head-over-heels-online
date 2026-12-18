import { type PlanetName, planets } from "../../../../sprites/planets";
import { entries } from "../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { iterateRoomJsonItemsWithIds } from "../../../RoomJsonItemIterators";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";

type MissingCrown = {
  planet: PlanetName;
};

/**
 * one of the five planets' crowns isn't anywhere in the campaign, so it can
 * never be completed. The crowns can live in any room, but all five must exist.
 * Campaign-level, so no `roomId`.
 */
export class MissingCrownVerifier<
  RoomId extends string,
> implements CampaignVerifier<MissingCrown, RoomId> {
  readonly verifierName = "Missing crown";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<MissingCrown, RoomId>> {
    const present = new Set<PlanetName>();
    for (const [, room] of entries(campaign.rooms)) {
      for (const [, pickup] of iterateRoomJsonItemsWithIds(
        room.items,
        "pickup",
      )) {
        if (pickup.config.gives === "crown") {
          present.add(pickup.config.planet);
        }
      }
    }
    for (const planet of planets) {
      if (present.has(planet)) {
        continue;
      }
      yield {
        severity: "warning",
        itemIds: [],
        msg: `No ${valueMd(planet)} crown`,
        fixable: false,
        fixText: `Add ${planet} crown somewhere`,
        issueData: { planet },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
