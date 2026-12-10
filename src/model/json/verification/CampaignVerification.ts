import type { RoomGraph } from "../../map/roomGridPositions";
import type { OptionallyNamedCampaign } from "../../modelTypes";

/**
 * how serious a verification issue is: an `"error"` stops the game working,
 * while a `"warning"` is harmless but suboptimal markup that could be tidied up
 */
export type CampaignVerificationSeverity = "error" | "warning";

export type CampaignVerificationIssue<TErr, RoomId extends string> = {
  severity: CampaignVerificationSeverity;
  msg: string;
  /** the room the problem is in, if it is specific to one room - lets the editor link there. Omitted for campaign-wide problems */
  roomId?: RoomId;
  /**
   * the items that should be updated to address the problem - lets the editor
   * select them. Empty if the problem isn't with particular items
   */
  itemIds: string[];
  /** whether the problem can be auto-fixed by calling the verifier's `fix` */
  fixable: boolean;
  /** when fixable, a short description of the fix (eg "remove toItemId from door a in room b"); otherwise an explanation of why it can't be auto-fixed */
  fixText: string;
  issueData: TErr;
  verifier: CampaignVerifier<TErr, RoomId>;
};

/**
 * a check run over a whole campaign. Verifiers are classes generic in the
 * campaign's room id type
 */
export type CampaignVerifier<TErr, RoomId extends string> = {
  verifierName: string;
  // the whole-campaign room graph is computed once by the orchestrator and passed
  // to every verifier; the ones that don't need it (most) simply ignore it
  check: (
    campaign: OptionallyNamedCampaign<RoomId>,
    graph: RoomGraph<RoomId>,
  ) => Generator<CampaignVerificationIssue<TErr, RoomId>>;
  // a method (not an arrow property) so its `TErr` parameter is bivariant - this
  // lets a CampaignVerifier<SpecificErr, RoomId> widen to
  // CampaignVerifier<unknown, RoomId> for the orchestrator, which treats
  // issueData opaquely and only passes it back here
  fix(
    campaign: OptionallyNamedCampaign<RoomId>,
    issueData: TErr,
  ): OptionallyNamedCampaign<RoomId>;
};

/**
 * the `fix` for a verifier whose issues are never auto-fixable (always
 * `fixable: false`). The dialog never calls it; it's a loud safety net.
 */
export const notAutoFixable = (): never => {
  throw new Error("this verification issue cannot be auto-fixed");
};
