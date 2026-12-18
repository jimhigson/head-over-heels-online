import type { Provider } from "@supabase/supabase-js";

import { ProviderIcon } from "../auth/ProviderIcon";
import { useSupabaseUser } from "../toolbar/useSupabaseUser";
import { useUsername } from "../toolbar/useUsername";

/** the profile menu's name in the menu bar: who is logged in, if anyone */
export const ProfileMenuName = () => {
  const user = useSupabaseUser();
  const username = useUsername(user?.id);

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
