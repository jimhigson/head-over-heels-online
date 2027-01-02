import { expect } from "@playwright/test";

import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

/**
 * the colour of the page behind the messages
 */
const black = "rgb(0, 0, 0)";

test.beforeEach(async ({ page }) => {
  await setupE2ePage(page);
});

test("the map page says so, legibly, if the campaign can’t be loaded", async ({
  page,
}) => {
  await page.route(/campaign\.columnar.*\.json/, (route) => route.abort());
  await page.goto("/map?track=0&roomId=blacktooth1head");

  const message = page.getByText("Could not load the original campaign:");
  await expect(message).toBeVisible();
  await expect(message).not.toHaveCSS("color", black);
  // each error is on a line of its own:
  await expect(message).toHaveCSS("white-space-collapse", "preserve-breaks");
});

test("the map page says so, legibly, if there is no such room", async ({
  page,
}) => {
  await page.goto("/map?track=0&roomId=noSuchRoom");

  const message = page.getByText("there is no room ‘noSuchRoom’");
  await expect(message).toBeVisible();
  await expect(message).not.toHaveCSS("color", black);
});
