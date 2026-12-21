import { useFetched } from "../../store/slices/api/useFetched";
import { usernameFetchable } from "../../store/slices/api/usernameFetchable";

export type CampaignOwnerNameProps = {
  /** the campaign owner's user id */
  userId: string;
};

/**
 * Renders "by {username}" for a campaign owned by someone other than the current
 * user. Rendered only in that case, so the username lookup never runs for your own
 * campaigns. Shows nothing while loading or if the owner has no profile name.
 */
export const CampaignOwnerName = ({ userId }: CampaignOwnerNameProps) => {
  const { data: username } = useFetched(usernameFetchable, userId);

  return username ?
      <>
        <span class="text-lightGrey">by</span>{" "}
        <span class="text-pink">{username}</span>
      </>
    : null;
};
