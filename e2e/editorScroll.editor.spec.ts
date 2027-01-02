import { expect, type Page } from "@playwright/test";

import { blockSizePx } from "../src/game/physics/mechanicsConstants";
import type { ScrollConfig } from "../src/model/json/ItemConfigMap";
import {
  editorCursorRoomJson,
  openEditor,
  placeItemAtWorldPosition,
  soleEditorItemOfType,
} from "./testUtils/editorInteractions";
import { test } from "./testUtils/test";

/**
 * put a scroll in the room and open its dialog, from the button shown while it
 * is selected
 */
const openDialogOfNewScroll = async (page: Page) => {
  await placeItemAtWorldPosition(page, "Scroll", {
    x: 1.5 * blockSizePx.x,
    y: 1.5 * blockSizePx.y,
    z: 0,
  });
  const { jsonItemId } = await soleEditorItemOfType(page, "pickup");
  await page.evaluate((id) => {
    window._e2e_store!.dispatch({
      type: "levelEditor/setTool",
      payload: { type: "pointer" },
    });
    window._e2e_store!.dispatch({
      type: "levelEditor/setSelectedItemsInRoom",
      payload: { selection: [{ jsonItemId: id }] },
    });
  }, jsonItemId);
  await page.getByRole("button", { name: "Edit scroll" }).click();

  const dialog = page.getByRole("dialog", { name: "Edit scroll" });
  // the text editor is focused once it has loaded:
  await expect(
    dialog.getByRole("textbox", { name: "Scroll markdown" }),
  ).toBeFocused();
  return {
    dialog,
    async markdownInRoom() {
      const { config } = (await editorCursorRoomJson(page)).items[jsonItemId!];
      return (config as Extract<ScrollConfig, { source: "inline" }>).markdown;
    },
  };
};

test("what is typed shows in the preview, and OK saves it to the scroll", async ({
  page,
}) => {
  await openEditor(page);
  const { dialog, markdownInRoom } = await openDialogOfNewScroll(page);

  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("## Notice");
  await page.keyboard.press("Enter");
  await page.keyboard.type("To all minions");

  await expect(dialog.getByRole("heading", { name: "Notice" })).toBeVisible();

  await dialog.getByRole("button", { name: "OK" }).click();
  await expect(dialog).toBeHidden();
  expect(await markdownInRoom()).toBe("## Notice\nTo all minions");
});

test("ctrl+enter, or cmd+enter, saves from the text editor", async ({
  page,
}) => {
  await openEditor(page);
  const { dialog, markdownInRoom } = await openDialogOfNewScroll(page);

  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("Hello");
  await page.keyboard.press("ControlOrMeta+Enter");

  await expect(dialog).toBeHidden();
  expect(await markdownInRoom()).toBe("Hello");
});

test("cancel leaves the scroll as it was", async ({ page }) => {
  await openEditor(page);
  const { dialog, markdownInRoom } = await openDialogOfNewScroll(page);
  const markdownBefore = await markdownInRoom();

  await page.keyboard.type("unwanted");
  await dialog.getByRole("button", { name: "Cancel" }).click();

  await expect(dialog).toBeHidden();
  expect(await markdownInRoom()).toBe(markdownBefore);
});
