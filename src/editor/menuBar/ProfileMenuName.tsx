import type { Provider } from "@supabase/supabase-js";

import { useUsernameRequest } from "../../store/slices/campaigns/campaignsApiSlice";
import { skipRequest } from "../../utils/redux/api/createUseRequest";
import { ProviderIcon } from "../auth/ProviderIcon";
import { useSupabaseUser } from "../toolbar/useSupabaseUser";

/** the profile menu's name in the menu bar: who is logged in, if anyone */
export const ProfileMenuName = () => {
  const user = useSupabaseUser();
  const { data: username } = useUsernameRequest(user ? user.id : skipRequest);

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
