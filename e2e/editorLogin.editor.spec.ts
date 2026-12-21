import { expect } from "@playwright/test";

import {
  fakeUser,
  jsonResponse,
  mockSupabase,
  networkFailure,
  storeSessionFor,
} from "./testUtils/editorSupabaseMock";
import { test } from "./testUtils/test";

const loggedInUser = fakeUser({
  id: "6f1d9c0e-3b7a-4c1e-9f55-0a2b3c4d5e6f",
  email: "tester@example.com",
});

test("logged out, the toolbar says so and offers each oauth provider the auth server has enabled", async ({
  page,
}) => {
  await mockSupabase(page, {
    authSettings: () =>
      jsonResponse({
        external: {
          email: true,
          phone: false,
          github: true,
          google: true,
          discord: false,
        },
      }),
  });
  await page.goto("./");

  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByText("Not logged in")).toBeVisible();

  await expect(
    toolbar.getByRole("button", { name: /github|google|discord|email|phone/ }),
  ).toHaveText([/github/, /google/]);
});

test("logged out, the profile menu offers each oauth provider the auth server has enabled", async ({
  page,
}) => {
  await mockSupabase(page, {
    authSettings: () =>
      jsonResponse({
        external: {
          email: true,
          phone: false,
          github: true,
          google: true,
          discord: false,
        },
      }),
  });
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
  await mockSupabase(page, {});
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

test("logged in, the toolbar shows the user’s username and offers to log out", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: { get_username: () => jsonResponse("e2e-tester") },
  });
  await page.goto("./");

  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();
  await expect(toolbar).toContainText("e2e-tester");
});

test("logged in, the profile menu is named for the user and offers to log out", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: { get_username: () => jsonResponse("e2e-tester") },
  });
  await page.goto("./");

  const profileMenu = page.getByRole("menuitem", { name: "Profile" });
  await expect(profileMenu).toContainText("e2e-tester");
  await profileMenu.click();
  await expect(page.getByRole("option")).toHaveText(["Log out"]);
});

test("logging out leaves the toolbar offering to log in", async ({ page }) => {
  await storeSessionFor(page, loggedInUser);
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: { get_username: () => jsonResponse("e2e-tester") },
  });
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });

  await toolbar.getByRole("button", { name: "Log out" }).click();

  await expect(toolbar.getByText("Not logged in")).toBeVisible();
});

test("a stored session the auth server has ended shows as logged out", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  await mockSupabase(page, {
    authUser: () =>
      jsonResponse(
        {
          code: 403,
          error_code: "session_not_found",
          msg: "Session from session_id claim in JWT does not exist",
        },
        403,
      ),
    rpc: { get_username: () => jsonResponse("e2e-tester") },
  });
  await page.goto("./");

  await expect(
    page.getByRole("group", { name: "toolbar" }).getByText("Not logged in"),
  ).toBeVisible();
});

test("with a stored session and the auth server unreachable, the toolbar says it can’t log in, and retrying logs in", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  const supabase = await mockSupabase(page, {
    authUser: () => networkFailure,
    rpc: { get_username: () => jsonResponse("e2e-tester") },
  });
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(
    toolbar.getByRole("heading", { name: "Can’t log in" }),
  ).toBeVisible();

  supabase.authUser = () => jsonResponse(loggedInUser);
  await toolbar.getByRole("button", { name: "Retry logging in" }).click();

  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();
});

test("when the login providers can’t be fetched, the toolbar says it can’t log in, and retrying lists them", async ({
  page,
}) => {
  const supabase = await mockSupabase(page, {
    authSettings: () => jsonResponse({ message: "upstream failure" }, 500),
  });
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(
    toolbar.getByRole("heading", { name: "Can’t log in" }),
  ).toBeVisible();

  supabase.authSettings = () =>
    jsonResponse({ external: { github: true, google: false } });
  await toolbar.getByRole("button", { name: "Retry logging in" }).click();

  await expect(toolbar.getByRole("button", { name: "github" })).toBeVisible();
});
