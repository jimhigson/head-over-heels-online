import type { Provider } from "@supabase/supabase-js";

import { useCampaignsUsernameRequest } from "../../store/slices/campaigns/campaignsApiSlice";
import { ProviderIcon } from "../auth/ProviderIcon";
import { useLoggedInUser } from "../toolbar/useLoggedInUser";

/** the profile menu's name in the menu bar: who is logged in, if anyone */
export const ProfileMenuName = () => {
  const user = useLoggedInUser();
  const { data: username } = useCampaignsUsernameRequest(
    user && { userId: user.id },
    {
      skip: user === undefined,
    },
  );

  if (!user) {
    return "Profile";
  }

  return (
    <>
      <ProviderIcon
        provider={user.app_metadata.provider as Provider}
        class="text-highlightBeige"
      />{" "}
      {username ?? user.email}
    </>
  );
};
