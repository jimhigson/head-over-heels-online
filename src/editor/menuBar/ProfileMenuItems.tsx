import { useAuthProvidersRequest } from "../../store/slices/auth/authApiSlice";
import { MenuItem } from "../../ui/menuBar/MenuItem";
import { MenuText } from "../../ui/menuBar/MenuText";
import { logInWithProvider } from "../auth/logInWithProvider";
import { logOut } from "../auth/logOut";
import {
  useIsAuthServerUnreachable,
  useIsLoggingIn,
  useLoggedInUser,
  useRetryReachingAuthServer,
} from "../toolbar/useLoggedInUser";

/** the profile menu: logging in or out */
export const ProfileMenuItems = () => {
  const user = useLoggedInUser();
  const { data: authProviders = [], error: authProvidersError } =
    useAuthProvidersRequest();
  const isAuthServerUnreachable = useIsAuthServerUnreachable();
  const isLoggingIn = useIsLoggingIn();
  const retryReachingAuthServer = useRetryReachingAuthServer();

  if (
    isAuthServerUnreachable ||
    (user === undefined && !isLoggingIn && authProvidersError !== undefined)
  ) {
    return (
      <>
        <MenuText text="Can’t reach the login server" />
        <MenuItem label="Retry logging in" onSelect={retryReachingAuthServer} />
      </>
    );
  }

  if (isLoggingIn) {
    return <MenuText text="Loading…" class="animate-flash" />;
  }

  if (user === undefined) {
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
