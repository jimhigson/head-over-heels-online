import {
  selectIsLoggedOut,
  selectLoggedInUser,
  useAuthCurrentUserRequest,
  useAuthProvidersRequest,
} from "../../store/slices/auth/authApiSlice";
import { useEditorAppSelector } from "../../store/store";

/**
 * the logged-in user, or undefined if there is none - or not known yet, see
 * `useIsLoggingIn` and `useIsAuthServerUnreachable`
 */
export const useLoggedInUser = () => {
  // makes the request, if not made yet:
  useAuthCurrentUserRequest();
  return useEditorAppSelector(selectLoggedInUser);
};

/**
 * still finding out if anybody is logged in
 */
export const useIsLoggingIn = () => {
  const { isLoading } = useAuthCurrentUserRequest();
  const isLoggedOut = useEditorAppSelector(selectIsLoggedOut);
  return isLoading && !isLoggedOut;
};

/** checking the login failed, as the auth server couldn't be reached */
export const useIsAuthServerUnreachable = () =>
  useAuthCurrentUserRequest().error !== undefined;

/**
 * a function that asks the auth server again who is logged in, and how they
 * can log in, eg after it couldn't be reached
 */
export const useRetryReachingAuthServer = () => {
  const { requestAgain: requestUserAgain } = useAuthCurrentUserRequest();
  const { requestAgain: requestAuthProvidersAgain } = useAuthProvidersRequest();
  return () => {
    requestUserAgain();
    requestAuthProvidersAgain();
  };
};
