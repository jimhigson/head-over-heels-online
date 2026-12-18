import type { OptionallyNamedCampaign } from "../../modelTypes";
import { allVerifiers } from "./allVerifiers";
import type { CampaignVerificationIssue } from "./CampaignVerification";
import { verificationGraph } from "./helpers/verificationGraph";

/**
 * Run all the verifiers against a campaign and flatten their results into a single array
 */
export const verifyCampaign = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
): CampaignVerificationIssue<unknown, RoomId>[] => {
  const graph = verificationGraph(campaign);
  return allVerifiers<RoomId>().flatMap((verifier) =>
    verifier.check(campaign, graph).toArray(),
  );
};
