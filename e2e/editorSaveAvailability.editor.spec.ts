import { expect } from "@playwright/test";

import {
  fakeUser,
  jsonResponse,
  mockSupabase,
  storeSessionFor,
} from "./testUtils/editorSupabaseMock";
import { test } from "./testUtils/test";

const loggedInUser = fakeUser({
  id: "6f1d9c0e-3b7a-4c1e-9f55-0a2b3c4d5e6f",
  email: "tester@example.com",
});

test("logged out, the toolbar’s save button is disabled", async ({ page }) => {
  await mockSupabase(page, {});
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByText("Not logged in")).toBeVisible();

  await expect(
    toolbar.getByRole("button", { name: "Save", exact: true }),
  ).toBeDisabled();
});

test("logged out, the campaign menu’s save and save as are disabled", async ({
  page,
}) => {
  await mockSupabase(page, {});
  await page.goto("./");
  await expect(
    page.getByRole("group", { name: "toolbar" }).getByText("Not logged in"),
  ).toBeVisible();

  await page.getByRole("menuitem", { name: "Campaign" }).click();

  await expect(
    page.locator('[role="option"][data-value="Save"]'),
  ).toHaveAttribute("data-disabled", "true");
  await expect(
    page.locator('[role="option"][data-value="Save as…"]'),
  ).toHaveAttribute("data-disabled", "true");
});

test("logged in, the toolbar’s save button is enabled for a campaign never saved", async ({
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

  await expect(
    toolbar.getByRole("button", { name: "Save", exact: true }),
  ).toBeEnabled();
});

test("logged in, the campaign menu’s save and save as are enabled for a campaign never saved", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: { get_username: () => jsonResponse("e2e-tester") },
  });
  await page.goto("./");
  await expect(
    page
      .getByRole("group", { name: "toolbar" })
      .getByRole("button", { name: "Log out" }),
  ).toBeVisible();

  await page.getByRole("menuitem", { name: "Campaign" }).click();

  await expect(
    page.locator('[role="option"][data-value="Save"]'),
  ).toHaveAttribute("data-disabled", "false");
  await expect(
    page.locator('[role="option"][data-value="Save as…"]'),
  ).toHaveAttribute("data-disabled", "false");
});

test("logged in, the save shortcut starts saving a campaign never saved under a new name", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      get_all_users_latest_campaigns: () => jsonResponse({}),
    },
  });
  await page.goto("./");
  await expect(
    page
      .getByRole("group", { name: "toolbar" })
      .getByRole("button", { name: "Log out" }),
  ).toBeVisible();

  await page.keyboard.press("Control+s");

  await expect(
    page.getByRole("dialog", { name: "Save campaign as" }),
  ).toBeVisible();
});
