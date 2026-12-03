import type { Upscale } from "../../../store/slices/upscale/Upscale";
import type {
  DisplaySettings,
  SoundSettings,
} from "../../../store/slices/userSettings/userSettingsSlice";
import type { RoomRendererType } from "./RoomRendererType";

/**
 * a camera angle change is NOT grounds for a new renderer: the renderer
 * detects the quarter flip itself and switches angle in place
 */
export const needsNewRoomRenderer = <
  RoomId extends string,
  RoomItemId extends string,
>(
  renderer: RoomRendererType<RoomId, RoomItemId> | undefined,
  roomChanged: boolean,
  upscale: Upscale,
  displaySettings: DisplaySettings,
  soundSettings: SoundSettings,
  paused: boolean,
  /**
   * whether the on-screen touch controls are shown - the room's place on
   * screen depends on it, and it can change mid-play (eg a gamepad connecting)
   */
  onScreenControls: boolean,
  /**
   * the WebGL context was lost and restored - the renderer's item sprites still
   * reference variant textures that died with the old WebGL context, so it must
   * be rebuilt to pick up the re-baked ones
   */
  webGlContextRestored: boolean,
  /**
   * the room's spritesheet was rebuilt - its old textures are destroyed, and
   * the renderer's sprites still reference them
   */
  spritesheetRebuilt: boolean,
): boolean =>
  renderer === undefined ||
  roomChanged ||
  webGlContextRestored ||
  spritesheetRebuilt ||
  renderer.renderContext.general.upscale !== upscale ||
  renderer.renderContext.general.displaySettings !== displaySettings ||
  renderer.renderContext.general.soundSettings !== soundSettings ||
  renderer.renderContext.general.paused !== paused ||
  renderer.renderContext.general.onScreenControls !== onScreenControls;
