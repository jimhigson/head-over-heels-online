import type { OptionallyNamedCampaign } from "../../modelTypes";
import { verifyCampaign } from "./verifyCampaign";

export type FixAllResult<RoomId extends string> = {
  campaign: OptionallyNamedCampaign<RoomId>;
  /** the `fixText` of every fix applied, in order */
  fixed: string[];
};

/**
 * apply the fix of every fixable issue the campaign has now. Issues a fix
 * causes are left for the user to see, and fix in turn
 */
export const fixAllVerificationIssues = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
): FixAllResult<RoomId> => {
  const fixableIssues = verifyCampaign(campaign).filter(
    ({ fixable }) => fixable,
  );
  return {
    campaign: fixableIssues.reduce(
      (fixedCampaign, issue) =>
        issue.verifier.fix(fixedCampaign, issue.issueData),
      campaign,
    ),
    fixed: fixableIssues.map(({ fixText }) => fixText),
  };
};
