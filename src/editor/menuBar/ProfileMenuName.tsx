import type { Provider } from "@supabase/supabase-js";

import { skipFetch, useFetched } from "../../store/slices/api/useFetched";
import { usernameFetchable } from "../../store/slices/api/usernameFetchable";
import { ProviderIcon } from "../auth/ProviderIcon";
import { useSupabaseUser } from "../toolbar/useSupabaseUser";

/** the profile menu's name in the menu bar: who is logged in, if anyone */
export const ProfileMenuName = () => {
  const user = useSupabaseUser();
  const { data: username } = useFetched(
    usernameFetchable,
    user ? user.id : skipFetch,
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
