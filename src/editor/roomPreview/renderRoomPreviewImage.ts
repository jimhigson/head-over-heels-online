import { autoDetectRenderer, Rectangle, type Renderer } from "pixi.js";

import { loadRoom } from "../../game/gameState/loadRoom/loadRoom";
import type { GeneralRenderContext } from "../../game/render/room/RoomRenderContexts";
import {
  noRoomRendererDecorators,
  RoomRenderer,
} from "../../game/render/room/RoomRenderer";
import { roomRenderExtent } from "../../game/render/room/roomRenderExtent";
import { blockstackPixiPalettes } from "../../sprites/palette/spritesheetPixiPalettes";
import { spritesheetMetas } from "../../sprites/spritesheet/spritesheetData/spritesheetMetaData";
import { Spritesheets } from "../../sprites/spritesheet/Spritesheets";
import { noPlanetsLiberated } from "../../store/slices/gameInPlay/gameInPlaySlice";
import { selectUpscale } from "../../store/slices/upscale/upscaleSlice";
import { emptyUserSettings } from "../../store/slices/userSettings/emptyUserSettings";
import { store } from "../../store/store";
import { emptyObject } from "../../utils/empty";
import { cameraAngleBase } from "../../utils/vectors/cameraAngleVectors";
import type {
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../editorTypes";

export const previewWidthPx = 320;
export const previewHeightPx = 240;

let rendererPromise: Promise<Renderer> | undefined;
let spritesheets: Spritesheets | undefined;

/**
 * lazily create the single off-screen renderer + its own Spritesheets
 * used for all room previews. Kept alive for the editor session - one extra
 * webgl context. Built with useBackBuffer so the shadow filter works during
 * extraction.
 */
const getRenderer = (): Promise<Renderer> => {
  if (rendererPromise === undefined) {
    rendererPromise = (async () => {
      const renderer = await autoDetectRenderer({
        preference: "webgl",
        width: previewWidthPx,
        height: previewHeightPx,
        background: blockstackPixiPalettes.basic.pureBlack,
        useBackBuffer: true,
        antialias: false,
      });
      const s = new Spritesheets();
      await s.loadImage(renderer, "blockstack");
      spritesheets = s;
      return renderer;
    })();
  }
  return rendererPromise;
};

/**
 * render a single, non-interactive frame of a room to a 320×240 webp data url,
 * with the room centred. The single renderer and its Spritesheets can only hold
 * one room's (planet, colour) at a time, so once the renderer is ready, drawing
 * must stay synchronous for calls not to overlap.
 */
export const renderRoomPreviewImage = async (
  roomId: EditorRoomId,
  roomJson: EditorRoomJson,
): Promise<string> => {
  const renderer = await getRenderer();
  const ssv = spritesheets!;

  const room = loadRoom({
    roomId,
    roomJson,
    roomPickupsCollected: emptyObject,
    scrollsRead: emptyObject,
    planetsLiberated: noPlanetsLiberated,
    // display heads and heels in their starting rooms:
    isNewGame: true,
    userSettings: emptyUserSettings,
  });

  ssv.rebuild(
    renderer,
    room.planet,
    room.color,
    spritesheetMetas.blockstack,
    1,
  );

  const general: GeneralRenderContext<EditorRoomId> = {
    displaySettings: { emulatedResolution: "amigaLowResPal" },
    soundSettings: { mute: true },
    pixiRenderer: renderer,
    gameState: undefined,
    paused: false,
    spritesheetMeta: spritesheetMetas.blockstack,
    upscale: selectUpscale(store.getState()),
    cameraAngle: cameraAngleBase,
    onScreenControls: false,
    speedCoefficient: 1,
    spritesheets: ssv,
    planetsLiberated: noPlanetsLiberated,
  };

  const roomRenderer = new RoomRenderer<EditorRoomId, EditorRoomItemId>(
    { room, general },
    noRoomRendererDecorators,
  );

  try {
    // the first tick treats every item as moved regardless of what is passed,
    // so a static render can pass an empty moved set
    roomRenderer.tick({
      deltaMS: 0,
      // no fps display in the editor - nothing records frame timings:
      timingRecord: undefined,
    });

    const {
      floors: { edgeLeftX: l, edgeRightX: r, bottomEdgeY: b },
      allItems: { topEdgeY: t },
    } = roomRenderExtent(room, spritesheetMetas.blockstack);

    const centreX = (l + r) / 2;
    const centreY = (t + b) / 2;
    const frame = new Rectangle(
      centreX - previewWidthPx / 2,
      centreY - previewHeightPx / 2,
      previewWidthPx,
      previewHeightPx,
    );

    const canvas = renderer.extract.canvas({
      target: roomRenderer.output.graphics,
      frame,
      clearColor: blockstackPixiPalettes.basic.pureBlack,
    });

    return (canvas as HTMLCanvasElement).toDataURL("image/webp", 0.5);
  } finally {
    roomRenderer.destroy();
  }
};
