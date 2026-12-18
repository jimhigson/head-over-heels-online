import { MenuItem } from "../../ui/menuBar/MenuItem";
import { MenuText } from "../../ui/menuBar/MenuText";
import { logInWithProvider } from "../auth/logInWithProvider";
import { logOut } from "../auth/logOut";
import { useAuthProviders } from "../auth/useAuthProviders";
import {
  useIsAuthServerUnreachable,
  useRetryReachingAuthServer,
  useSupabaseUser,
} from "../toolbar/useSupabaseUser";

/** the profile menu: logging in or out */
export const ProfileMenuItems = () => {
  const user = useSupabaseUser();
  const { data: authProviders = [], error: authProvidersError } =
    useAuthProviders();
  const authProvidersFailed = authProvidersError !== undefined;
  const isAuthServerUnreachable = useIsAuthServerUnreachable();
  const retryReachingAuthServer = useRetryReachingAuthServer();

  if (isAuthServerUnreachable || (user === null && authProvidersFailed)) {
    return (
      <>
        <MenuText text="Can’t reach the login server" />
        <MenuItem label="Retry logging in" onSelect={retryReachingAuthServer} />
      </>
    );
  }

  if (user === undefined) {
    return <MenuText text="Loading…" class="animate-flash" />;
  }

  if (user === null) {
    return (
      <>
        <MenuText text="Not logged in" />
        {authProviders.map((authProvider) => (
          <MenuItem
            key={authProvider}
            label={`Log in with ${authProvider}`}
            onSelect={() => logInWithProvider(authProvider)}
          />
        ))}
      </>
    );
  }

  return <MenuItem label="Log out" onSelect={logOut} />;
};
