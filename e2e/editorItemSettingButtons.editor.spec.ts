import { expect } from "@playwright/test";

import { blockSizePx } from "../src/game/physics/mechanicsConstants";
import {
  openEditor,
  placeItemAtWorldPosition,
  selectTool,
  soleEditorItemOfType,
} from "./testUtils/editorInteractions";
import { test } from "./testUtils/test";

test("with a teleporter selected, a button opens the dialog to choose where it leads", async ({
  page,
}) => {
  await openEditor(page);
  const inTheMiddle = { x: 3 * blockSizePx.x, y: 3 * blockSizePx.y, z: 0 };
  await placeItemAtWorldPosition(page, "Teleporter", inTheMiddle);
  await selectTool(page, "Pointer tool");
  const { jsonItemId } = await soleEditorItemOfType(page, "teleporter");
  await page.evaluate((teleporterId) => {
    window._e2e_store!.dispatch({
      type: "levelEditor/setSelectedItemsInRoom",
      payload: {
        selection: [{ jsonItemId: teleporterId, whichEditorGhost: undefined }],
      },
    });
  }, jsonItemId);

  await page.getByRole("button", { name: "Destination…" }).click();

  await expect(page.getByRole("dialog")).toContainText("Teleport to");
});
