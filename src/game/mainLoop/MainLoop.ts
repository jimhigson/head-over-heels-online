import {
  type Application,
  Container,
  Rectangle,
  type WebGLRenderer,
} from "pixi.js";

import { audioCtx } from "../../sound/audioCtx";
import { ensureRoomSoundsLoaded } from "../../sound/ensureRoomSoundsLoaded";
import {
  spritesheetArtName,
  spritesheetMetas,
  type SpritesheetName,
} from "../../sprites/spritesheet/spritesheetData/spritesheetMetaData";
import type { Spritesheets } from "../../sprites/spritesheet/Spritesheets";
import {
  errorCaught,
  selectHasError,
} from "../../store/slices/errors/errorsSlice";
import { loadFontsUi } from "../../store/slices/fonts/fontsApi";
import { selectFontsUi } from "../../store/slices/fonts/fontsApiSlice";
import type { PlanetsLiberated } from "../../store/slices/gameInPlay/gameInPlaySlice";
import {
  selectInputDirectionMode,
  selectIsPaused,
  selectIsPointerOnTube,
  selectLooksPaused,
  selectShouldRenderOnScreenControls,
  selectShowFps,
  selectSpritesheetName,
} from "../../store/slices/gameMenus/gameMenusSelectors";
import { selectIsAskedForSmoothingReadyToUse } from "../../store/slices/smoothing/selectIsAskedForSmoothingReadyToUse";
import { selectSpritesheetSmoothUpscale } from "../../store/slices/smoothing/selectSpritesheetSmoothUpscale";
import { selectIsSmoothingInProgress } from "../../store/slices/smoothing/smoothingSlice";
import type { Upscale } from "../../store/slices/upscale/Upscale";
import { selectGameEngineUpscale } from "../../store/slices/upscale/upscaleSlice";
import type {
  DisplaySettings,
  SoundSettings,
} from "../../store/slices/userSettings/userSettingsSlice";
import { store } from "../../store/store";
import { validateSceneGraph } from "../../utils/pixi/validateSceneGraph";
import { dataOrThrow } from "../../utils/redux/api/dataOrThrow";
import { createSerialisableErrors } from "../../utils/redux/createSerialisableErrors";
import type { AppTicker } from "../../utils/ticker/AppTicker";
import { appTicker } from "../../utils/ticker/appTickerInstance";
import type { Xy } from "../../utils/vectors/vectors";
import type { GameState } from "../gameState/GameState";
import { selectCurrentRoomState } from "../gameState/gameStateSelectors/selectCurrentRoomState";
import type { PointerTracker } from "../input/PointerTracker";
import { maxSubTickDeltaMs } from "../physics/mechanicsConstants";
import { ColourClashCircleEffectRenderer } from "../render/ColourClashCircleEffectRenderer";
import { HudRenderer } from "../render/hud/HudRenderer";
import { needsNewHudRenderer } from "../render/hud/needsNewHudRenderer";
import {
  importOnScreenControlsOnce,
  type OnScreenControlsModule,
} from "../render/hud/onScreenControls/OnScreenControls.import";
import { SoftwarePointerPixiRenderer } from "../render/pointer/SoftwarePointerPixiRenderer";
import { needsNewRoomRenderer } from "../render/room/needsNewRoomRenderer";
import type {
  InGameGeneralRenderContext,
  RoomRenderContextInGame,
} from "../render/room/RoomRenderContexts";
import {
  noRoomRendererDecorators,
  RoomRenderer,
} from "../render/room/RoomRenderer";
import type { RoomRendererType } from "../render/room/RoomRendererType";
import { RoomScrollRenderer } from "../render/room/RoomScrollRenderer";
import {
  type UiFontVariant,
  uiFontVariantAtResolution,
} from "../render/text/uiFont";
import { CrtEffectContainer } from "./CrtEffectContainer";
import { E2EEventBus } from "./E2EEventBus";
import {
  loadedFrameTimingStats,
  loadFrameTimingStats,
} from "./frameTiming/lazyFrameTimingStats";
import { registerDetailedFpsGlobal } from "./frameTiming/registerDetailedFpsGlobal";
import { progressGameState } from "./progressGameState";
import { progressWithSubTicks } from "./progressWithSubTicks";
import { rotateCameraIfInput } from "./rotateCameraIfInput";
import { tickCameraTransition } from "./tickCameraTransition";
import { tickGameSpeed } from "./tickGameSpeed";
import { transitionCameraAngle } from "./transitionCameraAngle";

registerDetailedFpsGlobal();

const quarterTurnClockwise = Math.PI / 2;

const pausedDimTint = 0x99_99_99;
const noTint = 0xff_ff_ff;

type HeldLoadName =
  "hudFont" | "onScreenControlsModule" | "roomSounds" | "spritesheet";

export class MainLoop<RoomId extends string> {
  #hudRenderer: HudRenderer<RoomId, string> | undefined;
  /**
   * room renderer can only be undefined if there is no current room - both
   * players have lost all lives
   */
  #roomRenderer: RoomRendererType<RoomId, string> | undefined;
  #worldContainer: Container = new Container({
    label: "MainLoop/worldContainer",
  });
  #worldSound: AudioNode = audioCtx.createGain();
  #physicsTicker = progressWithSubTicks(progressGameState, maxSubTickDeltaMs);
  /**
   * async loads in flight that rendering waits on: while any is held, ticks
   * skip rendering; each is released once it settles, and rendering resumes on
   * the next tick
   */
  #heldLoads = new Set<HeldLoadName>();

  #onScreenControlsModule: OnScreenControlsModule | undefined;

  /**
   * the sheet is drawn at another upscale than the settings ask for, and one
   * at theirs is being smoothed or uploaded
   */
  #smoothUpscaleUpgradeComing = false;

  #mainContainer = new Container({
    label: "MainLoop/mainContainer",
    children: [this.#worldContainer],
  });

  #app: Application<WebGLRenderer>;
  #gameState: GameState<RoomId>;
  #spritesheets: Spritesheets;
  #crtEffectContainer: CrtEffectContainer<RoomId>;
  #pointerTracker: PointerTracker;
  /** rebuilt whenever the hud renderer is, since both draw from the same spritesheet */
  #softwarePointerRenderer: SoftwarePointerPixiRenderer | undefined;
  /**
   * the single general render context, owned and mutated in place
   * here for use in both the room and hud renderers
   */
  #generalRenderContext: InGameGeneralRenderContext<RoomId> | undefined =
    undefined;

  constructor(
    app: Application<WebGLRenderer>,
    gameState: GameState<RoomId>,
    spritesheets: Spritesheets,
    pointerTracker: PointerTracker,
  ) {
    this.#app = app;
    this.#gameState = gameState;
    this.#spritesheets = spritesheets;
    this.#pointerTracker = pointerTracker;
    this.#crtEffectContainer = new CrtEffectContainer(
      app.stage,
      this.#mainContainer,
    );
    try {
      const storeState = store.getState();

      const gameEngineUpscale = selectGameEngineUpscale(storeState);

      this.#worldSound.connect(audioCtx.destination);
      app.stage.addChild(this.#crtEffectContainer);
      app.stage.scale = gameEngineUpscale;

      const startingRoom = selectCurrentRoomState(gameState);
      if (startingRoom === undefined) {
        throw new Error("main loop with no starting room");
      }

      this.#crtEffectContainer.rebuild(
        true,
        { shouldRestart: true, toggled: false },
        storeState.upscale.upscale,
        storeState.userSettings.userSettings.displaySettings,
      );
    } catch (e) {
      this.#handleError(e);
      return;
    }
  }

  #handleError(thrown: unknown) {
    console.error(thrown);
    store.dispatch(
      errorCaught({
        caughtErrors: createSerialisableErrors(thrown),
        openedAt: appTicker.time,
      }),
    );
  }

  /**
   * skip rendering until the load settles, then resume on the next tick
   */
  #holdRenderingFor(heldLoadName: HeldLoadName, loadPromise: Promise<unknown>) {
    this.#heldLoads.add(heldLoadName);
    loadPromise
      .finally(() => {
        this.#heldLoads.delete(heldLoadName);
        if (import.meta.env.MODE === "visual-regression") {
          this.#__e2e_announceRenderingSuspension!();
        }
      })
      .catch((e: unknown) => this.#handleError(e));
    if (import.meta.env.MODE === "visual-regression") {
      this.#__e2e_announceRenderingSuspension!();
    }
  }

  // the last variant found to be loaded, so it isn't looked up every tick:
  #loadedUiFontVariant: UiFontVariant | undefined;

  #firstFrameMarked = false;
  #firstSmoothedFrameMarked = false;

  // set when the canvas regains its WebGL context after a loss; the next tick
  // refetches the spritesheet image and re-bakes the variants, whose
  // RenderTextures died with the old WebGL context:
  #webGlContextRestored = false;

  // set when a variants rebuild recreated the original spritesheet - sprites
  // built from it (eg the hud's) hold destroyed textures, so their renderer
  // must be recreated. Held (rather than a per-tick local) because a tick can
  // rebuild and then skip rendering while it waits on another asset, leaving
  // the recreation owed to a later tick:
  #originalSheetRebuilt = false;

  // set when the room's sheet was rebuilt - the room renderer's sprites hold
  // its destroyed textures, so it must be recreated. Held for the same reason
  // as #originalSheetRebuilt:
  #spritesheetRebuilt = false;

  #onWebGlContextRestored = () => {
    this.#webGlContextRestored = true;
    // every baked RenderTexture died with the old context - dropping them also
    // resets the loaded sprite option, so the next tick's isTextureLoaded
    // check refetches the image and re-bakes the original from it:
    this.#spritesheets.discardTexturesAfterContextLoss();
  };

  /**
   * whether ticks are currently returning without drawing, eg true if loading
   * spritesheets or changing some other option that is applied asynchronously
   */
  #renderingSuspended = false;

  /**
   * say whether ticks are drawing, whenever that changes. Announced from
   * wherever a hold is taken or released rather than from the tick, so it is
   * known as soon as it is true - a suspended loop has no next tick to say it
   * in, and a resumed one has not drawn yet
   */
  #__e2e_announceRenderingSuspension =
    import.meta.env.MODE === "visual-regression" ?
      () => {
        // a coming upgrade still renders, but the frames it renders are
        // about to change, so a test waits for it too
        const suspended =
          this.#heldLoads.size > 0 || this.#smoothUpscaleUpgradeComing;

        if (suspended === this.#renderingSuspended) {
          return;
        }
        this.#renderingSuspended = suspended;
        E2EEventBus.emit(suspended ? "renderingSuspended" : "renderingResumed");
      }
      // nothing to announce outside a build a test drives: gated here rather
      // than inside, so the body - and the bus it reaches for - is not built
    : undefined;

  #tickAndCatch = (ticker: AppTicker): void => {
    try {
      this.#tick(ticker);
    } catch (thrown) {
      const wrappedError = new Error("Error caught in main loop tick", {
        cause: thrown,
      });
      this.#handleError(wrappedError);
    }
  };

  #tickRootContainer({
    gameEngineUpscale,
    rotate90,
    gameEngineScreenSize,
  }: Upscale) {
    const { stage } = this.#app;

    stage.scale = gameEngineUpscale;
    this.#mainContainer.rotation = rotate90 ? quarterTurnClockwise : 0;
    this.#mainContainer.position.x = rotate90 ? gameEngineScreenSize.y : 0;
  }

  /**
   * the single {@link InGameGeneralRenderContext} shared by the room and hud
   * renderers, mutated in place (never reassigned once created) so a renderer
   * not recreated this frame keeps reading live values from the same object.
   */
  #syncGeneralRenderContext(
    /**
     * rewrite the recreation-triggered fields below - pass true exactly when a
     * renderer is (re)created, the only time they can have changed
     */
    rebuildStable: boolean,
    paused: boolean,
    displaySettings: DisplaySettings,
    soundSettings: SoundSettings,
    spritesheetName: SpritesheetName,
    upscale: Upscale,
    /** whether the on-screen touch controls are shown */
    onScreenControls: boolean,
    /** continuous camera rotation, stepping through θ(t) mid-turn */
    cameraAngle: Xy,
    /** game-speed multiplier - <1 for slow-mo, 0 while paused */
    speedCoefficient: number,
    planetsLiberated: PlanetsLiberated,
  ): InGameGeneralRenderContext<RoomId> {
    const existing = this.#generalRenderContext;

    if (existing === undefined) {
      const created: InGameGeneralRenderContext<RoomId> = {
        gameState: this.#gameState,
        pixiRenderer: this.#app.renderer,
        spritesheets: this.#spritesheets,
        paused,
        displaySettings,
        soundSettings,
        spritesheetMeta: spritesheetMetas[spritesheetName],
        upscale,
        onScreenControls,
        cameraAngle,
        speedCoefficient,
        planetsLiberated,
      };
      this.#generalRenderContext = created;
      return created;
    }

    if (rebuildStable) {
      existing.paused = paused;
      existing.displaySettings = displaySettings;
      existing.soundSettings = soundSettings;
      existing.spritesheetMeta = spritesheetMetas[spritesheetName];
      existing.upscale = upscale;
      existing.onScreenControls = onScreenControls;
    }

    existing.cameraAngle = cameraAngle;
    existing.speedCoefficient = speedCoefficient;
    existing.planetsLiberated = planetsLiberated;
    return existing;
  }

  // elapsedMS, not deltaMS: elapsedMS is the raw time since the last frame,
  // while deltaMS has already been scaled by the ticker's speed. Taking the raw
  // lets us apply gamespeed ourselves, which leaves the ticker's speed as a pure
  // output - written for the animations to follow, never read back - so time
  // handed to ticker.update() always reaches the physics intact
  #tick = ({ elapsedMS }: AppTicker): void => {
    // unconditional and before any early return below, so the CRT-toggle hide
    // never stays applied longer than its deadline and a finished switch-on
    // filter always gets dropped promptly:
    this.#crtEffectContainer.tickStart();

    const tickState = store.getState();
    const showFps = selectShowFps(tickState);
    const timingRecord = showFps ? loadedFrameTimingStats() : undefined;
    if (showFps && timingRecord === undefined) {
      // the frame-timing chunk is lazy-loaded - start (or continue) fetching
      // it; frames until it lands just go unmeasured
      loadFrameTimingStats();
    }

    if (!tickState.gameInPlay.gameRunning) {
      // the effect that starts this loop may not unmount exactly when the game stops due
      // to react/preact being async, so we may get a few ticks after the game has stopped
      return;
    }

    if (selectHasError(tickState)) {
      // if there is an error, we don't want to tick the game state
      // as it will probably cause the same error again - do not tick
      // until the error is dismissed
      return;
    }

    const {
      userSettings: {
        userSettings: {
          displaySettings: tickDisplaySettings,
          soundSettings: tickSoundSettings,
        },
      },
      gameInPlay: {
        gameInPlay: { freeCharacters: tickFreeCharacters },
      },
      upscale: { upscale: tickUpscale },
    } = tickState;

    const gameSpeed = tickGameSpeed(tickState, this.#gameState);
    // the ticker's minFPS is the slowest frame rate it will report time for.
    // Similarly use it to cap our non-pixi deltaMS:
    const maxStepMs = 1_000 / this.#app.ticker.minFPS;
    const deltaMS = Math.min(elapsedMS, maxStepMs) * gameSpeed;

    // set the ticker speed so Animated Sprites run at the right speed, otherwise
    // we don't use the ticker's speed in our app:
    this.#app.ticker.speed = gameSpeed;

    if (import.meta.env.MODE === "visual-regression" && deltaMS !== 0) {
      // screenshots are taken with the world frozen, so every advance of game
      // time is either a deliberate fast-forward or the reason a capture came
      // out non-deterministic. The e2e run forwards the browser console into
      // its own log, so this is the record of what actually moved and when
      // roomTime is the clock the simulation's own decisions key off (eg when a
      // monster next turns), so it is what has to match between machines for a
      // capture to match its baseline - log where this step starts from
      console.log(
        `[game-speed] physics advanced ${deltaMS}ms (elapsed ${elapsedMS}ms × gameSpeed ${gameSpeed}) from roomTime ${selectCurrentRoomState(this.#gameState)?.roomTime}`,
      );
    }

    // frozen as soon as a menu opens, but only drawn paused once it is drawn
    const isPaused = selectIsPaused(tickState);
    const looksPaused = selectLooksPaused(tickState, appTicker.time);

    const selectedSpritesheetName = selectSpritesheetName(tickState);
    const tickSpritesheetName =
      looksPaused ?
        spritesheetMetas[selectedSpritesheetName].spritesheetWhenPaused
      : selectedSpritesheetName;
    const tickSpritesheetMeta = spritesheetMetas[tickSpritesheetName];

    this.#mainContainer.tint =
      looksPaused && tickSpritesheetMeta.isUncolourisedOf === undefined ?
        pausedDimTint
      : noTint;

    // the upscale the settings ask for, and the one the sheet is drawn at:
    // the same, unless the sheet is still being smoothed at the one asked for
    const tickTargetSmoothUpscale = selectSpritesheetSmoothUpscale(tickState);
    const tickDrawnSmoothUpscale =
      this.#spritesheets.isSmoothedAt(tickTargetSmoothUpscale) ?
        tickTargetSmoothUpscale
      : this.#spritesheets.spritesheetSmoothUpscale;

    const tickHudFontVariant = uiFontVariantAtResolution(
      tickDrawnSmoothUpscale,
    );
    if (
      tickHudFontVariant !== this.#loadedUiFontVariant &&
      selectFontsUi(tickState, { variant: tickHudFontVariant }) !== undefined
    ) {
      this.#loadedUiFontVariant = tickHudFontVariant;
    }
    if (
      tickHudFontVariant !== this.#loadedUiFontVariant &&
      !this.#heldLoads.has("hudFont")
    ) {
      // the hud rasterises its text synchronously from a web font, so the
      // variant for this tick's baked upscale factor must be registered first
      this.#holdRenderingFor(
        "hudFont",
        loadFontsUi({ variant: tickHudFontVariant }).then((fontResult) =>
          dataOrThrow(fontResult, "could not load the hud's font"),
        ),
      );
    }

    // the rotation advances on the game-speed-scaled clock, so slow-motion
    // (or a zero game speed) slows/freezes a rotation mid-turn for
    // inspection; tests never rely on the transition playing out - they set
    // the angle they want and run at zero speed, so it stays there:
    if (!isPaused) {
      rotateCameraIfInput(this.#gameState);
      tickCameraTransition(this.#gameState, deltaMS);
    }

    // note that progressing the game state can change/reload the room,
    // so we need to tick physics considering recreating the room renderer
    timingRecord?.startPhysics();
    if (deltaMS !== 0) {
      this.#physicsTicker(this.#gameState, deltaMS);
    }
    timingRecord?.endPhysics();

    // read after the rotate-input read above, so a rotation input this frame
    // takes effect immediately:
    const tickCameraAngle = this.#gameState.targetCameraAngle;

    timingRecord?.startUpdateSceneGraph();
    // the tick could end on a different room than it started on, eg if ticking
    // the physics caused the player to go through a door:
    const tickEndRoom = selectCurrentRoomState(this.#gameState);

    if (tickEndRoom === undefined) {
      // the game is over - there's no need to do any more in this loop, and the loop should
      // soon terminate:
      return;
    }

    const roomChanged = this.#roomRenderer?.renderContext.room !== tickEndRoom;

    const spritesheetVariantsStale =
      (roomChanged ||
        this.#webGlContextRestored ||
        this.#spritesheets.spritesheetSmoothUpscale !==
          tickDrawnSmoothUpscale ||
        (this.#roomRenderer !== undefined &&
          tickSpritesheetMeta !==
            this.#roomRenderer.renderContext.general.spritesheetMeta)) &&
      tickEndRoom !== undefined &&
      !this.#heldLoads.has("spritesheet");

    if (spritesheetVariantsStale) {
      const tickSpritesheetArtName = spritesheetArtName(tickSpritesheetMeta);
      if (!this.#spritesheets.isTextureLoaded(tickSpritesheetArtName)) {
        this.#holdRenderingFor(
          "spritesheet",
          this.#spritesheets.loadImage(
            this.#app.renderer,
            tickSpritesheetArtName,
          ),
        );
      } else {
        const rebuildStartMs = performance.now();
        this.#originalSheetRebuilt ||= this.#spritesheets.rebuild(
          this.#app.renderer,
          tickEndRoom.planet,
          tickEndRoom.color,
          tickSpritesheetMeta,
          tickDrawnSmoothUpscale,
        );
        this.#spritesheetRebuilt = true;
        timingRecord?.recordSpritesheetRebuild(
          performance.now() - rebuildStartMs,
        );
      }
    }

    const smoothingReadyToUse = selectIsAskedForSmoothingReadyToUse(tickState);
    const smoothUpscaleUpgradeComing =
      tickTargetSmoothUpscale !== tickDrawnSmoothUpscale &&
      (smoothingReadyToUse || selectIsSmoothingInProgress(tickState));
    if (smoothUpscaleUpgradeComing !== this.#smoothUpscaleUpgradeComing) {
      this.#smoothUpscaleUpgradeComing = smoothUpscaleUpgradeComing;
      if (import.meta.env.MODE === "visual-regression") {
        this.#__e2e_announceRenderingSuspension!();
      }
    }
    if (
      tickTargetSmoothUpscale !== tickDrawnSmoothUpscale &&
      smoothingReadyToUse &&
      this.#spritesheets.isTextureLoaded(
        spritesheetArtName(tickSpritesheetMeta),
      ) &&
      // an upload into a lost context draws nothing - wait for it to be restored
      !this.#app.renderer.gl.isContextLost()
    ) {
      // the sheet is rebuilt at the new upscale once it is uploaded
      this.#spritesheets.uploadSmoothUpscaledToGpu(this.#app.renderer);
    }

    if (
      roomChanged &&
      tickEndRoom !== undefined &&
      !this.#heldLoads.has("roomSounds")
    ) {
      // sounds excluded from the initial sound load (eg, room entry tunes) - if
      // this room's items need one that isn't loaded yet, hold off rendering
      // until it is, like a spritesheet variant load
      const roomSoundsPromise = ensureRoomSoundsLoaded(
        tickEndRoom,
        this.#gameState.campaign,
      );
      if (roomSoundsPromise !== undefined) {
        this.#holdRenderingFor("roomSounds", roomSoundsPromise);
      }
    }

    const tickOnScreenControls = selectShouldRenderOnScreenControls(tickState);
    if (
      tickOnScreenControls &&
      this.#onScreenControlsModule === undefined &&
      !this.#heldLoads.has("onScreenControlsModule")
    ) {
      // fetched only once a tick asks for them; the hud is built after
      this.#holdRenderingFor(
        "onScreenControlsModule",
        importOnScreenControlsOnce().then((onScreenControlsModule) => {
          this.#onScreenControlsModule = onScreenControlsModule;
        }),
      );
    }

    if (this.#heldLoads.size > 0) {
      // still loading something rendering needs — skip rendering
      return;
    }

    // render hud start
    timingRecord?.startHudUpdate();
    const tickInputDirectionMode = selectInputDirectionMode(tickState);

    const createNewHudRenderer = needsNewHudRenderer(
      this.#hudRenderer,
      tickSpritesheetMeta,
      tickOnScreenControls,
      tickInputDirectionMode,
      tickUpscale,
      this.#webGlContextRestored,
      this.#originalSheetRebuilt,
    );

    // read before #syncGeneralRenderContext below overwrites the shared
    // render context in place - the comparisons inside decide() need the
    // room renderer's last-built values, not this tick's new ones
    const crtEffectDecision = this.#crtEffectContainer.decide(
      this.#gameState,
      tickDisplaySettings,
      this.#generalRenderContext?.displaySettings,
      this.#roomRenderer !== undefined,
    );

    // a rebuild is fine mid-transition: the fresh renderer builds against the
    // discrete (nearest-quarter) angle like any renderer, and the playing
    // transition carries on over it - eg a turn continues through a door into
    // the next room (rooms share a world orientation under the angle-free
    // model):
    const createNewRoomRenderer = needsNewRoomRenderer(
      this.#roomRenderer,
      roomChanged,
      tickUpscale,
      tickDisplaySettings,
      tickSoundSettings,
      looksPaused,
      tickOnScreenControls,
      this.#webGlContextRestored,
      this.#spritesheetRebuilt,
    );

    const { cameraTransition } = this.#gameState;

    // continuous θ(t) angle while a rotation animates, settled quarter-angle otherwise:
    const cameraAngle =
      cameraTransition === undefined ? tickCameraAngle : (
        transitionCameraAngle(
          cameraTransition.fromAngle,
          cameraTransition.arc,
          cameraTransition.progress,
          cameraTransition.startSlope,
        )
      );

    const general = this.#syncGeneralRenderContext(
      createNewHudRenderer || createNewRoomRenderer,
      looksPaused,
      tickDisplaySettings,
      tickSoundSettings,
      tickSpritesheetName,
      tickUpscale,
      tickOnScreenControls,
      cameraAngle,
      gameSpeed,
      tickState.gameInPlay.gameInPlay.planetsLiberated,
    );

    if (createNewHudRenderer) {
      this.#hudRenderer?.destroy();
      this.#hudRenderer = new HudRenderer(
        {
          general,
          inputDirectionMode: tickInputDirectionMode,
        },
        this.#onScreenControlsModule,
      );
      this.#mainContainer.addChild(this.#hudRenderer.output);
    }

    if (createNewRoomRenderer) {
      // pointer uses textures from the palette swopped room's sheet, which gets rebuilt when room changes,
      // simplest solution is to remake it:
      this.#softwarePointerRenderer?.destroy();
      this.#softwarePointerRenderer = new SoftwarePointerPixiRenderer(
        this.#pointerTracker,
        general.pixiRenderer,
        general.spritesheets,
      );
      // on top of the picture, but outside its squash - drawn exactly where hits land
      this.#crtEffectContainer.addChild(this.#softwarePointerRenderer.output);
    }

    this.#hudRenderer!.tick({
      screenSize: tickUpscale.gameEngineScreenSize,
      deltaMS,
      room: tickEndRoom,
      freeCharacters: tickFreeCharacters,
    });
    this.#softwarePointerRenderer!.tick(selectIsPointerOnTube(tickState));
    timingRecord?.endHudUpdate();

    if (
      // for several things that change infrequently, we don't bother to try to adjust the room scene
      // graph if it changes - we simply destroy and recreate it entirely:
      createNewRoomRenderer
    ) {
      this.#roomRenderer?.destroy();

      if (tickEndRoom) {
        const roomRenderContext: RoomRenderContextInGame<RoomId, string> = {
          general,
          room: tickEndRoom,
        };
        this.#roomRenderer = new RoomScrollRenderer(
          roomRenderContext,
          new ColourClashCircleEffectRenderer(
            roomRenderContext,
            new RoomRenderer(roomRenderContext, noRoomRendererDecorators),
          ),
        );
        this.#worldContainer.addChild(this.#roomRenderer.output.graphics);
        this.#roomRenderer.output.sound?.connect(this.#worldSound);
      } else {
        this.#roomRenderer = undefined;
      }

      this.#tickRootContainer(tickUpscale);

      // setting static boundsArea helps if a filter is put over the whole output container, since the bounds of the
      // container won't change. Eg, a lift going vertically up into a screen y-coord where previously nothing was
      // rendered does not stretch the container upwards
      this.#mainContainer.boundsArea = new Rectangle(
        0,
        0,
        tickUpscale.rotate90 ?
          tickUpscale.gameEngineScreenSize.y
        : tickUpscale.gameEngineScreenSize.x,
        tickUpscale.rotate90 ?
          tickUpscale.gameEngineScreenSize.x
        : tickUpscale.gameEngineScreenSize.y,
      );
    }

    this.#crtEffectContainer.tickPixelAspect(tickUpscale, tickDisplaySettings);

    // most reasons the switch-on should restart also rebuild the room
    // renderer anyway, but a respawn that reuses the same room object (two
    // playables sharing a room, not in symbiosis) doesn't - rebuild() takes
    // createNewRoomRenderer so it can still act on its own in that case:
    this.#crtEffectContainer.rebuild(
      createNewRoomRenderer,
      crtEffectDecision,
      tickUpscale,
      tickDisplaySettings,
    );

    // both recoveries are done for this tick: the variants are re-baked and the
    // hud/room renderers recreated, so nothing still references textures that
    // died with the old WebGL context or the previous original sheet:
    this.#webGlContextRestored = false;
    this.#originalSheetRebuilt = false;
    this.#spritesheetRebuilt = false;

    // the room renderer runs even while paused
    if (this.#roomRenderer !== undefined) {
      this.#roomRenderer.tick({ deltaMS, timingRecord });
    }

    timingRecord?.endUpdateSceneGraph();

    // inline env reads so this is statically dead at tree-shake time and the
    // checker never ships in a production build; also check in the
    // visual-regression build so the e2e suite catches broken invariants
    // (destroyed/null textures) instead of an opaque pixi crash
    if (import.meta.env.DEV || import.meta.env.MODE === "visual-regression") {
      validateSceneGraph(this.#app.stage);
    }

    try {
      timingRecord?.startPixiRender();
      this.#app.render();
      timingRecord?.endPixiRender();
      if (!this.#firstFrameMarked) {
        this.#firstFrameMarked = true;
        // readiness signal for network-cost measurement (true-site-size)
        performance.mark("first-gameplay");
      }
      if (
        !this.#firstSmoothedFrameMarked &&
        this.#spritesheets.spritesheetSmoothUpscale > 1
      ) {
        this.#firstSmoothedFrameMarked = true;
        // readiness signal for network-cost measurement (true-site-size)
        performance.mark("smooth-ui-ready");
      }
      if (import.meta.env.MODE === "visual-regression") {
        // what this frame actually reflects - lets playwright wait for a change
        // to land in the output rather than guessing with a fixed delay:
        E2EEventBus.emit("frameRendered", {
          roomId: tickEndRoom.id,
          spritesheetName: tickSpritesheetName,
          cameraAngle,
          spritesheetSmoothUpscale: this.#spritesheets.spritesheetSmoothUpscale,
        });
      }
    } catch (e) {
      throw new Error("Error in Pixi.js app.render()", { cause: e });
    }

    timingRecord?.tickDone();
  };

  start() {
    this.#app.canvas.addEventListener(
      "webglcontextrestored",
      this.#onWebGlContextRestored,
    );
    appTicker.add(this.#tickAndCatch);
    return this;
  }
  stop() {
    this.#app.canvas.removeEventListener(
      "webglcontextrestored",
      this.#onWebGlContextRestored,
    );
    this.#app.stage.removeChild(this.#crtEffectContainer);
    this.#worldSound.disconnect();
    this.#roomRenderer?.destroy();
    this.#roomRenderer = undefined;
    this.#hudRenderer?.destroy();
    this.#softwarePointerRenderer?.destroy();
    appTicker.remove(this.#tickAndCatch);
  }
}
