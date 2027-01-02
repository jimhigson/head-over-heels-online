import { expect, type Page } from "@playwright/test";

import type { EditorRootState } from "../src/store/store";
import {
  clickMapRoomButton,
  hoverMapRoom,
  openEditor,
} from "./testUtils/editorInteractions";
import { test } from "./testUtils/test";

test("hovering another room on the map shows a preview image of it", async ({
  page,
}) => {
  await openEditor(page);
  // the room being edited has no preview, so move to a new room above it
  await clickMapRoomButton(page, "up", "add");

  await hoverMapRoom(page, "room_0");

  const preview = page.getByRole("img", { name: "preview of room room_0" });
  // drawn with software webgl, so can take longer than an expect waits:
  await preview.waitFor();
  await expect(page.locator("[popover]", { has: preview })).toHaveScreenshot(
    "room_0-preview-tooltip.png",
    // the room name's font renders slightly differently between OSes
    { maxDiffPixelRatio: 0.01 },
  );
});

/**
 * dispatch to the level editor's slice, for edits whose own ui isn't under test
 */
const dispatchToLevelEditor = (
  page: Page,
  actionName: string,
  payload: object,
): Promise<void> =>
  page.evaluate(
    ([name, actionPayload]) => {
      window._e2e_store!.dispatch({
        type: `levelEditor/${name}`,
        payload: actionPayload,
      });
    },
    [actionName, payload] as const,
  );

test("the preview of a room edited since it was last shown is drawn again", async ({
  page,
}) => {
  await openEditor(page);
  await clickMapRoomButton(page, "up", "add");
  const preview = page.getByRole("img", { name: "preview of room room_0" });
  await hoverMapRoom(page, "room_0");
  const srcBeforeEdit = (await preview.getAttribute("src"))!;

  await dispatchToLevelEditor(page, "changeToRoom", { roomId: "room_0" });
  await dispatchToLevelEditor(page, "changeRoomColour", {
    colour: { hue: "magenta", shade: "basic" },
    timestamp: 0,
  });
  await dispatchToLevelEditor(page, "changeToRoom", { roomId: "room_1" });
  await hoverMapRoom(page, "room_0");

  await expect(preview).not.toHaveAttribute("src", srcBeforeEdit);
});

test("a renamed room has a preview, and none is kept under its old name", async ({
  page,
}) => {
  await openEditor(page);
  await clickMapRoomButton(page, "up", "add");
  await hoverMapRoom(page, "room_0");
  await page.getByRole("img", { name: "preview of room room_0" }).waitFor();

  await dispatchToLevelEditor(page, "renameRoom", {
    fromRoomId: "room_0",
    toRoomId: "cellar",
    timestamp: 0,
  });
  await hoverMapRoom(page, "cellar");

  await page.getByRole("img", { name: "preview of room cellar" }).waitFor();
  expect(
    await page.evaluate(() =>
      Object.keys(
        (window._e2e_store!.getState() as EditorRootState).roomPreviews.cache
          .image!,
      ),
    ),
  ).toEqual(["cellar"]);
});

test("the preview of a deleted room is forgotten", async ({ page }) => {
  await openEditor(page);
  await clickMapRoomButton(page, "up", "add");
  await hoverMapRoom(page, "room_0");
  await page.getByRole("img", { name: "preview of room room_0" }).waitFor();

  await dispatchToLevelEditor(page, "removeRoom", { roomId: "room_0" });

  expect(
    await page.evaluate(
      () =>
        (window._e2e_store!.getState() as EditorRootState).roomPreviews.cache
          .image,
    ),
  ).toEqual({});
});

test("a preview that can't be drawn says why", async ({ page }) => {
  await openEditor(page);
  await clickMapRoomButton(page, "up", "add");
  // the room being edited is drawn already; previews have a renderer of their own:
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });

  await hoverMapRoom(page, "room_0");

  const failedPreview = page.locator("[popover]", {
    hasText: "Preview failed to load",
  });
  await expect(failedPreview).toContainText(
    "This browser does not support WebGL",
  );
});
