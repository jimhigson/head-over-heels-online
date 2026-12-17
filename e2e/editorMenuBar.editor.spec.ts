import { expect } from "@playwright/test";

import { openEditor } from "./testUtils/editorInteractions";
import { test } from "./testUtils/test";

for (const { name, endInLine } of [
  { name: "Campaign", endInLine: "left" },
  // too near the right of the window to open towards it:
  { name: "Profile", endInLine: "right" },
] as const) {
  test(`the ${name} menu drops down from its name, in line with its ${endInLine}`, async ({
    page,
  }) => {
    await openEditor(page);
    const menuName = page
      .getByRole("menubar")
      .getByRole("menuitem", { name, exact: true });
    await menuName.click();

    const edges = (locator: typeof menuName) =>
      locator.evaluate((element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { left, right, top, bottom };
      });
    const nameEdges = await edges(menuName);
    const menuEdges = await edges(page.locator(":popover-open"));
    expect({
      [endInLine]: menuEdges[endInLine],
      top: menuEdges.top,
    }).toEqual({
      [endInLine]: nameEdges[endInLine],
      top: nameEdges.bottom,
    });
  });
}
