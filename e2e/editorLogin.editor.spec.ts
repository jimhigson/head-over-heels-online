import { expect } from "@playwright/test";

import { createLocalSupabaseDbUser } from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import {
  endLocalSupabaseDbSession,
  signInToLocalSupabaseDb,
} from "./testUtils/localSupabaseDb/localSupabaseDbClient";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

test("logged out, the toolbar says so and offers each oauth provider the auth server has enabled", async ({
  page,
}) => {
  await page.goto("./");

  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByText("Not logged in")).toBeVisible();

  // the e2e db enables github and google, besides email:
  await expect(
    toolbar.getByRole("button", { name: /github|google|discord|email|phone/ }),
  ).toHaveText([/github/, /google/]);
});

test("logged out, the profile menu offers each oauth provider the auth server has enabled", async ({
  page,
}) => {
  await page.goto("./");
  await expect(
    page.getByRole("group", { name: "toolbar" }).getByText("Not logged in"),
  ).toBeVisible();

  await page.getByRole("menuitem", { name: "Profile" }).click();

  await expect(page.getByRole("option")).toHaveText([
    "Log in with github",
    "Log in with google",
  ]);
});

test("choosing a provider goes to log in with it, to come back to the editor", async ({
  page,
}) => {
  // answered here, to stay on the editor rather than go on to the provider:
  await page.route(/\/auth\/v1\/authorize\?/, (route) =>
    route.fulfill({ status: 204 }),
  );
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByText("Not logged in")).toBeVisible();

  const authorizeRequested = page.waitForRequest(
    (request) => new URL(request.url()).pathname === "/auth/v1/authorize",
  );
  await toolbar.getByRole("button", { name: "github" }).click();
  const authorizeUrl = new URL((await authorizeRequested).url());

  const editorUrl = new URL(page.url());
  editorUrl.hash = "";
  expect({
    provider: authorizeUrl.searchParams.get("provider"),
    redirectTo: authorizeUrl.searchParams.get("redirect_to"),
  }).toEqual({ provider: "github", redirectTo: editorUrl.href });
});

test("logged in, the toolbar shows the user's username and offers to log out", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await signInToLocalSupabaseDb(page, tester);
  await page.goto("./");

  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();
  await expect(toolbar).toContainText(tester.username);
});

test("logged in, the profile menu is named for the user and offers to log out", async ({
  page,
}) => {
  const tester = await createLocalSupabaseDbUser("tester");
  await signInToLocalSupabaseDb(page, tester);
  await page.goto("./");

  const profileMenu = page.getByRole("menuitem", { name: "Profile" });
  await expect(profileMenu).toContainText(tester.username);
  await profileMenu.click();
  await expect(page.getByRole("option")).toHaveText(["Log out"]);
});

test("logging out leaves the toolbar offering to log in", async ({ page }) => {
  await signInToLocalSupabaseDb(
    page,
    await createLocalSupabaseDbUser("tester"),
  );
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });

  await toolbar.getByRole("button", { name: "Log out" }).click();

  await expect(toolbar.getByText("Not logged in")).toBeVisible();
});

test("if logging in, and log out out before the auth server has returned who is logged in, the ui goes back to offering to log in", async ({
  page,
}) => {
  await signInToLocalSupabaseDb(
    page,
    await createLocalSupabaseDbUser("tester"),
  );
  const { promise: logOutClickedPromise, resolve: logoutCLickedResolve } =
    Promise.withResolvers<void>();
  await page.route(/\/auth\/v1\/user$/, async (route) => {
    // after logout is clicked...
    await logOutClickedPromise;
    // ...let user data request continue to the server
    await route.fallback();
  });
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });

  // the stored session is enough for the toolbar to show the user:
  await toolbar.getByRole("button", { name: "Log out" }).click();
  logoutCLickedResolve();

  // wait for auth client to return the (ignored) user request:
  await page.waitForFunction(() =>
    Object.values(
      window._e2e_store?.getState().auth.requests.currentUser ?? {},
    ).some((requestStatuses) => requestStatuses?.get?.type === "fulfilled"),
  );

  // even though user data came back, because we logged out, it isn't used
  await expect(toolbar.getByText("Not logged in")).toBeVisible();
});

test("a stored session the auth server has ended shows as logged out", async ({
  page,
}) => {
  const session = await signInToLocalSupabaseDb(
    page,
    await createLocalSupabaseDbUser("tester"),
  );
  await endLocalSupabaseDbSession(session);
  await page.goto("./");

  await expect(
    page.getByRole("group", { name: "toolbar" }).getByText("Not logged in"),
  ).toBeVisible();
});

test("with a stored session and the auth server unreachable, the toolbar says it can't log in, and retrying logs in", async ({
  page,
}) => {
  await signInToLocalSupabaseDb(
    page,
    await createLocalSupabaseDbUser("tester"),
  );
  let authServerReachable = false;
  await page.route(/\/auth\/v1\/user$/, (route) =>
    authServerReachable ? route.fallback() : route.abort("connectionrefused"),
  );
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(
    toolbar.getByRole("heading", { name: "Can’t log in" }),
  ).toBeVisible();

  authServerReachable = true;
  await toolbar.getByRole("button", { name: "Retry logging in" }).click();

  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();
});

test("when the login providers can't be fetched, the toolbar says it can't log in, and retrying lists them", async ({
  page,
}) => {
  let authServerReachable = false;
  await page.route(/\/auth\/v1\/settings$/, (route) =>
    authServerReachable ? route.fallback() : route.abort("connectionrefused"),
  );
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(
    toolbar.getByRole("heading", { name: "Can’t log in" }),
  ).toBeVisible();

  authServerReachable = true;
  await toolbar.getByRole("button", { name: "Retry logging in" }).click();

  await expect(toolbar.getByRole("button", { name: "github" })).toBeVisible();
});
