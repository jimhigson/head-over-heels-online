import { expect } from "@playwright/test";

import { blockSizePx } from "../src/game/physics/mechanicsConstants";
import {
  editorCursorRoomJson,
  openEditor,
  placeItemAtWorldPosition,
} from "./testUtils/editorInteractions";
import { test } from "./testUtils/test";

test("an edit made before the page is reloaded can be undone and redone after", async ({
  page,
}) => {
  await openEditor(page);
  const roomJsonBefore = await editorCursorRoomJson(page);
  await placeItemAtWorldPosition(page, "Artificial block", {
    x: 1.5 * blockSizePx.x,
    y: 1.5 * blockSizePx.y,
    z: 0,
  });
  const roomJsonAfter = await editorCursorRoomJson(page);
  expect(roomJsonAfter).not.toEqual(roomJsonBefore);

  // an edit is stored a moment after it is made. The chosen tool is stored too,
  // so the block is looked for in the campaign:
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("persist:hohol/levelEditor") ?? "{}")
            .campaignInProgress ?? "",
      ),
    )
    .toContain("artificial");

  // opening the editor again reloads the page:
  await openEditor(page);
  expect(await editorCursorRoomJson(page)).toEqual(roomJsonAfter);

  await page.getByRole("button", { name: "Undo", exact: true }).click();
  expect(await editorCursorRoomJson(page)).toEqual(roomJsonBefore);

  await page.getByRole("button", { name: "Redo", exact: true }).click();
  expect(await editorCursorRoomJson(page)).toEqual(roomJsonAfter);
});
