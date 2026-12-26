import { expect } from "@playwright/test";

import { createLocalSupabaseDbUser } from "./testUtils/localSupabaseDb/insertTestDataToLocalSupabaseDb";
import { signInToLocalSupabaseDb } from "./testUtils/localSupabaseDb/localSupabaseDbClient";
import { test } from "./testUtils/test";

test.use({ useLocalSupabaseDb: true });

test("logged out, the toolbar's save button is disabled", async ({ page }) => {
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByText("Not logged in")).toBeVisible();

  await expect(
    toolbar.getByRole("button", { name: "Save", exact: true }),
  ).toBeDisabled();
});

test("logged out, the campaign menu's save and save as are disabled", async ({
  page,
}) => {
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

test("logged in, the toolbar's save button is enabled for a campaign never saved", async ({
  page,
}) => {
  await signInToLocalSupabaseDb(
    page,
    await createLocalSupabaseDbUser("tester"),
  );
  await page.goto("./");
  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar.getByRole("button", { name: "Log out" })).toBeVisible();

  await expect(
    toolbar.getByRole("button", { name: "Save", exact: true }),
  ).toBeEnabled();
});

test("logged in, the campaign menu's save and save as are enabled for a campaign never saved", async ({
  page,
}) => {
  await signInToLocalSupabaseDb(
    page,
    await createLocalSupabaseDbUser("tester"),
  );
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
  await signInToLocalSupabaseDb(
    page,
    await createLocalSupabaseDbUser("tester"),
  );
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
