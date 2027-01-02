import {
  BrowserAdapter,
  DOMAdapter,
  type ICanvas,
  type Renderer,
} from "pixi.js";
import type { SetRequired } from "type-fest";

import type { GeneralRenderContext } from "../game/render/room/RoomRenderContexts";
import type { RoomRenderer } from "../game/render/room/RoomRenderer";
import type { RoomState } from "../model/RoomState";
import { spritesheetMetas } from "../sprites/spritesheet/spritesheetData/spritesheetMetaData";
import { noPlanetsLiberated } from "../store/slices/gameInPlay/gameInPlaySlice";
import { selectUpscale } from "../store/slices/upscale/upscaleSlice";
import { emptyUserSettings } from "../store/slices/userSettings/emptyUserSettings";
import { store } from "../store/store";

/**
 * stands in for pixi's renderer: rendering a scene graph, including baking a
 * container to a texture, does nothing
 */
const headlessPixiRenderer = { render() {} } as unknown as Renderer;

/**
 * a canvas for floating text, whose 2d context measures text by its length
 * in (8px) characters and draws nothing
 */
const textCanvas = () => {
  const context: Partial<CanvasRenderingContext2D> = {
    measureText: (text) => ({ width: text.length * 8 }) as TextMetrics,
    scale() {},
    fillText() {},
  };
  return { width: 0, height: 0, getContext: () => context };
};

/**
 * the render context a test gives for a room, over the defaults for the rest
 */
type HeadlessRenderContext<RoomId extends string> = SetRequired<
  Partial<GeneralRenderContext<RoomId>>,
  "cameraAngle"
>;

export type HeadlessRendering = {
  /**
   * a real room renderer, which makes and updates pixi's display objects as in
   * the browser. It has drawn nothing until its first tick
   */
  makeRoomRenderer: <RoomId extends string, RoomItemId extends string>(
    room: RoomState<RoomId, RoomItemId>,
    general: HeadlessRenderContext<RoomId>,
  ) => RoomRenderer<RoomId, RoomItemId>;
  /**
   * run the app ticker's next frame, so that animated sprites advance
   */
  advanceAnimationFrame: (deltaMS: number) => void;
};

/**
 * set up node with what the room renderers need of a browser, to render rooms
 * as far as pixi's scene graph without drawing it
 */
export const setupHeadlessRendering = async (): Promise<HeadlessRendering> => {
  // node never calls animation frames, so the latest is kept to be called by hand:
  let maybeAnimationFrame: FrameRequestCallback | undefined;
  // starts now, since the app ticker times its first frame from now:
  let animationFrameTime = performance.now();

  // no canvas, so pixi's shader programs - made as the render modules load,
  // so before they are imported - fall back to their default precision:
  const noCanvas: Partial<ICanvas> = { getContext: () => null };
  DOMAdapter.set({
    ...BrowserAdapter,
    createCanvas: () => noCanvas as ICanvas,
  });
  // a document for floating text to rasterise with:
  const textDocument: Partial<Document> = {
    fonts: { check: () => true } as Partial<FontFaceSet> as FontFaceSet,
    createElement: textCanvas as unknown as Document["createElement"],
  };
  globalThis.document = textDocument as Document;
  globalThis.requestAnimationFrame = (animationFrame) => {
    maybeAnimationFrame = animationFrame;
    return 1;
  };
  globalThis.cancelAnimationFrame = () => {
    maybeAnimationFrame = undefined;
  };

  const { Spritesheets } = await import("../sprites/spritesheet/Spritesheets");
  const { noRoomRendererDecorators, RoomRenderer } =
    await import("../game/render/room/RoomRenderer");

  const spritesheets = new Spritesheets();
  // no image to load, so the sheets are built over Texture.EMPTY:
  await spritesheets.loadImage(headlessPixiRenderer, "blockstack");

  return {
    makeRoomRenderer(room, general) {
      spritesheets.rebuild(
        headlessPixiRenderer,
        room.planet,
        room.color,
        spritesheetMetas.blockstack,
        1,
      );
      return new RoomRenderer(
        {
          room,
          general: {
            displaySettings: emptyUserSettings.displaySettings,
            // muted, so there are no sound renderers:
            soundSettings: { mute: true },
            pixiRenderer: headlessPixiRenderer,
            paused: false,
            spritesheetMeta: spritesheetMetas.blockstack,
            upscale: selectUpscale(store.getState()),
            onScreenControls: false,
            speedCoefficient: 1,
            spritesheets,
            planetsLiberated: noPlanetsLiberated,
            ...general,
          },
        },
        noRoomRendererDecorators,
      );
    },
    advanceAnimationFrame(deltaMS) {
      animationFrameTime += deltaMS;
      maybeAnimationFrame?.(animationFrameTime);
    },
  };
};
