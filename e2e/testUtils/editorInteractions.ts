import { expect, type Page } from "@playwright/test";

import type { ButtonMode } from "../../src/editor/EditorMap/EditorMapInsertButtonDecorator";
import type { EditorRoomJson } from "../../src/editor/editorTypes";
import type { EditorE2eItem } from "../../src/editor/RoomEditingArea/useEditorE2eApi";
import type { OpenRoomId } from "../../src/editor/slice/OpenRoom";
import type { EditorRootState } from "../../src/store/store";
import type {
  DirectionXy4,
  DirectionXyz4,
  Xy,
  Xyz,
} from "../../src/utils/vectors/vectors";
import { whilePainting } from "./advanceGameTime";

/**
 * draw an editor frame without moving any clock on.
 *
 * The editor is built for e2e in the same mode the game is, so its clock is
 * driven from here too: it renders when this asks it to and at no other time
 */
export const paintEditorFrame = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const advanceTime = window.__e2e_advanceTime;
    if (advanceTime === undefined) {
      throw new Error(
        "__e2e_advanceTime is not on the window - is this a visual-regression build?",
      );
    }
    advanceTime(0);
  });

/**
 * draw frames until an open room has been drawn as it is now. The room is not
 * drawn on the next frame if its spritesheet is still loading, or if the room
 * has just been reloaded. Clicks before it is drawn find nothing in the room
 */
export const paintUntilRoomIsDrawn = (
  page: Page,
  /**
   * which open room - the active one if not given
   */
  openRoomId?: OpenRoomId,
) =>
  whilePainting(
    page,
    page.waitForFunction(
      (id) => window._e2e_editor!.openRoom(id)!.isDrawn(),
      openRoomId,
    ),
  );

/**
 * open the editor and wait until it is ready to be pointed at: the room is
 * loaded, rendered, and fitted in the pane
 */
export const openEditor = async (page: Page): Promise<void> => {
  await page.goto("./");
  // the e2e api appears once the (lazily loaded) room editing area has mounted,
  // and the room has items once it has loaded:
  await page.waitForFunction(
    () => (window._e2e_editor?.openRoom()?.items().length ?? 0) > 0,
  );
  await paintUntilRoomIsDrawn(page);
  await fitRoomInView(page);
};

/** fit the room to the pane, so that all of it can be pointed at */
export const fitRoomInView = async (page: Page): Promise<void> => {
  await page.getByRole("button", { name: "Fit room in view" }).click();
  // pixi routes a pointer to whatever it last drew, so nothing can be pointed
  // at - or clicked - until the room has been drawn once at this fitting
  await paintEditorFrame(page);
};

export const rotateActiveRoomViewTo = async (
  page: Page,
  /** where world "away" should appear on screen */
  awayAppearsAs: DirectionXy4,
): Promise<void> => {
  await page.evaluate((direction) => {
    window._e2e_store!.dispatch({
      type: "levelEditor/rotateViewTo",
      payload: direction,
    });
  }, awayAppearsAs);
  // the turn is drawn on a frame; until one is asked for, the room on screen -
  // and so what a pointer would hit - is still at the old angle
  await paintEditorFrame(page);
};

const editorSliceState = (page: Page) =>
  page.evaluate(
    () => (window._e2e_store!.getState() as EditorRootState).levelEditor,
  );

/**
 * get the room json for the room being edited, as it would be saved
 */
export const editorCursorRoomJson = async (
  page: Page,
): Promise<EditorRoomJson> => {
  const {
    campaignInProgress,
    layout: { nodes },
    focusedTabGroupId,
  } = await editorSliceState(page);
  // the cursor room is the one in front of the focused pane:
  const focusedTabGroup = nodes[focusedTabGroupId];
  if (focusedTabGroup.type !== "tabGroup") {
    throw new Error("the focused pane is not in the layout");
  }
  const frontTab = nodes[focusedTabGroup.frontTabId];
  if (frontTab.type !== "tab") {
    throw new Error("the focused pane has no front tab");
  }
  const frontOpenRoom = nodes[frontTab.children[0]];
  if (frontOpenRoom.type !== "openRoom") {
    throw new Error("the front tab has no open room");
  }
  const { roomId: frontTabRoomId } = frontOpenRoom;
  return campaignInProgress.rooms[frontTabRoomId] as EditorRoomJson;
};

/**
 * an open room's items, as picking sees them
 */
export const editorItems = async (
  page: Page,
  /**
   * which open room - the active one if not given
   */
  openRoomId?: OpenRoomId,
): Promise<Array<EditorE2eItem>> =>
  page.evaluate((id) => window._e2e_editor!.openRoom(id)!.items(), openRoomId);

/**
 * the angle an open room is viewed from
 */
export const editorCameraAngle = async (
  page: Page,
  /**
   * which open room - the active one if not given
   */
  openRoomId?: OpenRoomId,
): Promise<Xy> =>
  page.evaluate(
    (id) => window._e2e_editor!.openRoom(id)!.cameraAngle(),
    openRoomId,
  );

/**
 * the one item in the room of the given type - fails the test if the room does
 * not hold exactly one
 */
export const soleEditorItemOfType = async (
  page: Page,
  type: EditorE2eItem["type"],
  /**
   * which open room - the active one if not given
   */
  openRoomId?: OpenRoomId,
): Promise<EditorE2eItem> => {
  const matching = (await editorItems(page, openRoomId)).filter(
    (item) => item.type === type,
  );
  expect(matching, `expected exactly one ${type} in the room`).toHaveLength(1);
  return matching[0];
};

/** put the mouse over the given world position in an open room's pane */
export const pointAtWorldPosition = async (
  page: Page,
  worldPosition: Xyz,
  /**
   * which open room - the active one if not given
   */
  openRoomId?: OpenRoomId,
): Promise<void> => {
  await paintUntilRoomIsDrawn(page, openRoomId);
  const clientXy = await page.evaluate(
    ({ position, id }) =>
      window._e2e_editor!.openRoom(id)!.worldToClient(position),
    { position: worldPosition, id: openRoomId },
  );
  await page.mouse.move(clientXy.x, clientXy.y);
  // what the pointer resolved to is worked out as the editor draws, so the
  // move is not answered until a frame has been asked for
  await paintEditorFrame(page);
};

/** choose a tool from the toolbar, by the tool button's accessible name */
export const selectTool = async (
  page: Page,
  toolButtonName: string,
): Promise<void> => {
  await page.getByRole("button", { name: toolButtonName, exact: true }).click();
};

/**
 * take the named item tool and click with it at a world position - the
 * position is pointed at first, as a user would, so the item is placed against
 * whatever is drawn there
 */
export const placeItemAtWorldPosition = async (
  page: Page,
  itemToolButtonName: string,
  worldPosition: Xyz,
): Promise<void> => {
  await selectTool(page, itemToolButtonName);
  await pointAtWorldPosition(page, worldPosition);
  await page.mouse.down();
  await page.mouse.up();
  // draw what the click did, so the room it left behind is the one read back
  await paintUntilRoomIsDrawn(page);
};

/**
 * what the pointer resolved to in an open room's pane, as of the last mouse
 * move
 */
export const editorPointingAt = async (
  page: Page,
  /**
   * which open room - the active one if not given
   */
  openRoomId?: OpenRoomId,
) =>
  page.evaluate(
    (id) => window._e2e_editor!.openRoom(id)!.pointingAt(),
    openRoomId,
  );

/** the world-space centre of one face (a unit ± axis normal) of an item */
export const faceCentreWorld = (
  { box }: Pick<EditorE2eItem, "box">,
  face: Xyz,
): Xyz => ({
  x:
    box.x +
    (face.x > 0 ? box.xd
    : face.x < 0 ? 0
    : box.xd / 2),
  y:
    box.y +
    (face.y > 0 ? box.yd
    : face.y < 0 ? 0
    : box.yd / 2),
  z:
    box.z +
    (face.z > 0 ? box.zd
    : face.z < 0 ? 0
    : box.zd / 2),
});

/** click one of the map's buttons around the current room */
export const clickMapRoomButton = async (
  page: Page,
  direction: DirectionXyz4,
  mode: ButtonMode,
): Promise<void> => {
  await page
    .locator(`a[data-direction="${direction}"][data-mode="${mode}"]`)
    .click();
};

/**
 * put the mouse over a room on the editor's map, towards its floor's
 * right-hand corner
 */
export const hoverMapRoom = async (
  page: Page,
  roomId: string,
): Promise<void> => {
  // if a tooltip is still open from where the pointer was (eg a map button
  // just clicked), the room's tooltip can lose interest and close again soon
  // after opening - so move off and let every tooltip close first:
  await page.mouse.move(0, 0);
  await expect(page.locator("[popover]:popover-open")).toHaveCount(0);

  const roomFloor = page.locator(`[data-room-click^="${roomId}/"]`);
  const floorBox = await roomFloor.boundingBox();
  if (floorBox === null) {
    throw new Error(`room ${roomId} is not on the map`);
  }
  // off-centre, since a room adjacent to the current one can sit under its buttons
  await roomFloor.hover({
    position: { x: floorBox.width * 0.75, y: floorBox.height * 0.7 },
  });
};
