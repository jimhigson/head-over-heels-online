import { allVerifiers } from "./allVerifiers";
import type { CampaignVerificationIssue } from "./CampaignVerification";
import { verificationGraph } from "./helpers/verificationGraph";
import type { VerifiableCampaign } from "./VerifiableCampaign";

/**
 * Run all the verifiers against a campaign and flatten their results into a single array
 */
export const verifyCampaign = <RoomId extends string>(
  campaign: VerifiableCampaign<RoomId>,
): CampaignVerificationIssue<unknown, RoomId>[] => {
  const graph = verificationGraph(campaign);
  return allVerifiers<RoomId>().flatMap((verifier) =>
    verifier.check(campaign, graph).toArray(),
  );
};
