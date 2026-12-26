import type { Container, Sprite } from "pixi.js";

import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { MonsterItemType } from "../../../model/json/MonsterItemType";
import type { RoomState } from "../../../model/RoomState";
import { isAnimationId, isTextureId } from "../../../sprites/assertIsTextureId";
import type {
  AppSpritesheet,
  AppSpritesheetWithVariants,
} from "../../../sprites/spritesheet/AppSpritesheet";
import type { BaseAnimationId } from "../../../sprites/spritesheet/spritesheetData/makeSpritesheetData";
import type { DoughnuttableId } from "../../../sprites/spritesheet/spritesheetData/variantSpritesheetData";
import { variantTextureId } from "../../../sprites/spritesheet/variantTextureId";
import { renderBobSine } from "../../../utils/maths/renderBob";
import {
  resolveSpriteDirectionIndexXy4,
  spriteFlipXAtAngle,
} from "../../../utils/vectors/resolveCameraRelativeVector";
import {
  type DirectionIndexXy4,
  originXy,
  type Xy,
  xyEqual,
} from "../../../utils/vectors/vectors";
import { blockSizePx } from "../../physics/mechanicsConstants";
import {
  type AnimatedCreateSpriteOptions,
  createSprite,
} from "../createSprite";
import {
  createStackedSprites,
  type StackedSpritesContainer,
  stackedTopSymbol,
} from "./createStackedSprites";
import type { ItemAppearance } from "./ItemAppearance";
import type { ItemAppearanceOutsideView } from "./itemAppearanceOutsideView";

/** resolve the dalek animation id, using the dark variant if available for this room's scenery */
const dalekAnimationId = (
  room: RoomState<string, string>,
  spritesheet: AppSpritesheet,
): BaseAnimationId & DoughnuttableId => {
  if (room.color.shade !== "dimmed") {
    return "dalek";
  }

  const { data } = spritesheet;

  if (
    isAnimationId("dalek.dark", data) &&
    // use the floor texture existing to decide if the room has a dark variant - only use the
    // dark version of the monster in this case:
    isTextureId(`${room.planet}.dark.floor`, data)
  ) {
    return "dalek.dark";
  }

  return "dalek";
};

type MonsterRenderProps = {
  /** whether the sprite is drawn horizontally flipped */
  flipX: boolean;
  disabled: boolean;
  busyLickingDoughnutsOffFace: boolean;
};

type DirectionalMonsterRenderProps = MonsterRenderProps & {
  /** the directional sprite-variant index drawn */
  resolvedFacingArtIndexXy4: DirectionIndexXy4;
};

type HomingBotRenderProps = MonsterRenderProps & {
  walking: boolean;
};

/**
 * how a monster bobs up and down while it is enabled
 */
type Bob = {
  period: number;
  amplitude: number;
};
const nervousBob: Bob = { period: 50, amplitude: 0.25 };
const relaxedBob: Bob = { period: 200, amplitude: 1 };

/**
 * monsters animate only while enabled and not busy with doughnuts
 */
const isAnimating = ({
  disabled,
  busyLickingDoughnutsOffFace,
}: ItemState<MonsterItemType, string, string>): boolean =>
  !disabled && !busyLickingDoughnutsOffFace;

/**
 * a texture or animation id with the suffix for the monster's current
 * variant state
 */
const monsterVariantId = <Id extends DoughnuttableId>(
  id: Id,
  isReflection: boolean,
  {
    busyLickingDoughnutsOffFace,
    disabled,
  }: ItemState<MonsterItemType, string, string>,
) =>
  variantTextureId(
    id,
    isReflection,
    busyLickingDoughnutsOffFace,
    disabled,
    false,
  );

/**
 * a monster's render props, or undefined when its current rendering already
 * shows them - so only a redraw allocates
 */
const renderPropsIfChanged = (
  {
    disabled,
    busyLickingDoughnutsOffFace,
  }: ItemState<MonsterItemType, string, string>,
  flipX: boolean,
  currentlyRenderedProps: MonsterRenderProps | undefined,
): MonsterRenderProps | undefined =>
  (
    currentlyRenderedProps !== undefined &&
    disabled === currentlyRenderedProps.disabled &&
    busyLickingDoughnutsOffFace ===
      currentlyRenderedProps.busyLickingDoughnutsOffFace &&
    flipX === currentlyRenderedProps.flipX
  ) ?
    undefined
  : { flipX, disabled, busyLickingDoughnutsOffFace };

/**
 * the render props of a monster drawn facing one of four directions, or
 * undefined when its current rendering already shows them
 */
const directionalRenderPropsIfChanged = (
  state: ItemState<MonsterItemType, string, string>,
  cameraAngle: Xy,
  isReflection: boolean,
  currentlyRenderedProps: DirectionalMonsterRenderProps | undefined,
): DirectionalMonsterRenderProps | undefined => {
  // resolve the facing against the continuous camera angle to the
  // sprite-variant index, with its paired flip: the flip keeps the
  // sprite's painted shading on the monster's world faces (light source
  // fixed in the world), stepping through intermediate facings mid-turn.
  // Rounding happens only here, at the final sprite pick:
  const resolvedFacingArtIndexXy4 = resolveSpriteDirectionIndexXy4(
    state.direction,
    cameraAngle,
    isReflection,
  );
  const flipX = spriteFlipXAtAngle(cameraAngle);
  const { disabled, busyLickingDoughnutsOffFace } = state;

  return (
      currentlyRenderedProps !== undefined &&
        disabled === currentlyRenderedProps.disabled &&
        busyLickingDoughnutsOffFace ===
          currentlyRenderedProps.busyLickingDoughnutsOffFace &&
        resolvedFacingArtIndexXy4 ===
          currentlyRenderedProps.resolvedFacingArtIndexXy4 &&
        flipX === currentlyRenderedProps.flipX
    ) ?
      undefined
    : {
        resolvedFacingArtIndexXy4,
        flipX,
        disabled,
        busyLickingDoughnutsOffFace,
      };
};

/**
 * bob a monster's whole drawing up and down while it is enabled
 */
const bobbed = (
  output: Container,
  hash: number,
  disabled: boolean,
  room: RoomState<string, string>,
  uncolourised: boolean,
  { period, amplitude }: Bob,
): Container => {
  if (!disabled) {
    output.y = renderBobSine(
      room.roomTime,
      period,
      amplitude,
      hash,
      uncolourised,
    );
  }
  return output;
};

/**
 * bob the top of a monster's stacked drawing up and down while it is enabled
 */
const topBobbed = (
  output: Container,
  hash: number,
  disabled: boolean,
  room: RoomState<string, string>,
  uncolourised: boolean,
  { period, amplitude }: Bob,
): Container => {
  if (!disabled) {
    (output as StackedSpritesContainer<Sprite>)[stackedTopSymbol].y =
      -blockSizePx.z +
      renderBobSine(room.roomTime, period, amplitude, hash, uncolourised);
  }
  return output;
};

/**
 * a directional head stacked on the headless base
 */
const headOnFlashingBase = (
  headId: `${"computerBot" | "elephant" | "monkey"}.d${DirectionIndexXy4}`,
  isReflection: boolean,
  state: ItemState<MonsterItemType, string, string>,
  flipX: boolean,
  spritesheet: AppSpritesheetWithVariants,
): Container =>
  createStackedSprites({
    top: {
      textureId: monsterVariantId(headId, isReflection, state),
      flipX,
      spritesheet,
    },
    bottom: {
      animationId: monsterVariantId("headlessBase.flash", isReflection, state),
      // by playing once, the enemy's base flashes only when it has
      // just changed direction etc
      playOnce: "and-stop",
      flipX,
      spritesheet,
    },
  });

// directional, style, no anim
const skiHeadAppearance: ItemAppearance<
  "skiHead",
  DirectionalMonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { state, config },
    general: { spritesheets, cameraAngle },
  },
  currentRendering,
}) => {
  const changedRenderProps = directionalRenderPropsIfChanged(
    state,
    cameraAngle,
    isReflection,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    return "no-update";
  }
  const { resolvedFacingArtIndexXy4, flipX } = changedRenderProps;

  // fall back to the first style if this one is missing
  const preferredId =
    `skiHead.${config.style}.d${resolvedFacingArtIndexXy4}` as const;
  return {
    output: createSprite({
      textureId: monsterVariantId(
        isTextureId(preferredId, spritesheets.originalSpritesheet.data) ?
          preferredId
        : `skiHead.greenAndPink.d${resolvedFacingArtIndexXy4}`,
        isReflection,
        state,
      ),
      flipX,
      spritesheet: spritesheets.spritesheetForCurrentRoom,
    }),
    renderProps: changedRenderProps,
  };
};

// directional, no style, no anim - drawn with the elephant's art
const elephantHeadAppearance: ItemAppearance<
  "elephantHead",
  DirectionalMonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { state },
    general: { spritesheets, cameraAngle },
  },
  currentRendering,
}) => {
  const changedRenderProps = directionalRenderPropsIfChanged(
    state,
    cameraAngle,
    isReflection,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    return "no-update";
  }

  return {
    output: createSprite({
      textureId: monsterVariantId(
        `elephant.d${changedRenderProps.resolvedFacingArtIndexXy4}`,
        isReflection,
        state,
      ),
      flipX: changedRenderProps.flipX,
      spritesheet: spritesheets.spritesheetForCurrentRoom,
    }),
    renderProps: changedRenderProps,
  };
};

// directional, anim
const turtleAppearance: ItemAppearance<
  "turtle",
  DirectionalMonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { hash, state },
    general: { paused, spritesheets, cameraAngle },
  },
  currentRendering,
}) => {
  const changedRenderProps = directionalRenderPropsIfChanged(
    state,
    cameraAngle,
    isReflection,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    return "no-update";
  }
  const { resolvedFacingArtIndexXy4, flipX } = changedRenderProps;
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;

  return {
    output:
      isAnimating(state) ?
        createSprite({
          animationId: monsterVariantId(
            `turtle.d${resolvedFacingArtIndexXy4}`,
            isReflection,
            state,
          ),
          flipX,
          spritesheet,
          paused,
          startFramePhase: hash,
        })
      : createSprite({
          textureId: monsterVariantId(
            `turtle.d${resolvedFacingArtIndexXy4}.1`,
            isReflection,
            state,
          ),
          flipX,
          spritesheet,
        }),
    renderProps: changedRenderProps,
  };
};

// directional, animated, stacked
const cybermanAppearance: ItemAppearance<
  "cyberman",
  DirectionalMonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { hash, state },
    room,
    general: { paused, spritesheets, spritesheetMeta, cameraAngle },
  },
  currentRendering,
}) => {
  const uncolourised = spritesheetMeta.isUncolourisedOf !== undefined;
  const changedRenderProps = directionalRenderPropsIfChanged(
    state,
    cameraAngle,
    isReflection,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    topBobbed(
      currentRendering!.output!,
      hash,
      state.disabled,
      room,
      uncolourised,
      relaxedBob,
    );
    return "no-update";
  }
  const { resolvedFacingArtIndexXy4, flipX } = changedRenderProps;
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;

  const body = {
    textureId: monsterVariantId(
      `cyberman.d${resolvedFacingArtIndexXy4}`,
      isReflection,
      state,
    ),
    flipX,
    spritesheet,
  };

  return {
    output:
      !state.disabled || state.busyLickingDoughnutsOffFace ?
        topBobbed(
          createStackedSprites({
            top: body,
            bottom: {
              animationId: monsterVariantId(
                "bubbles.jetpack",
                isReflection,
                state,
              ),
              paused,
              spritesheet,
            },
          }),
          hash,
          state.disabled,
          room,
          uncolourised,
          relaxedBob,
        )
        // charging on a toaster
      : createSprite(body),
    renderProps: changedRenderProps,
  };
};

// directional, not animated, stacked (base)
const computerBotAppearance: ItemAppearance<
  "computerBot",
  DirectionalMonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { hash, state },
    room,
    general: { spritesheets, spritesheetMeta, cameraAngle },
  },
  currentRendering,
}) => {
  const uncolourised = spritesheetMeta.isUncolourisedOf !== undefined;
  const changedRenderProps = directionalRenderPropsIfChanged(
    state,
    cameraAngle,
    isReflection,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    topBobbed(
      currentRendering!.output!,
      hash,
      state.disabled,
      room,
      uncolourised,
      nervousBob,
    );
    return "no-update";
  }

  return {
    output: topBobbed(
      headOnFlashingBase(
        `computerBot.d${changedRenderProps.resolvedFacingArtIndexXy4}`,
        isReflection,
        state,
        changedRenderProps.flipX,
        spritesheets.spritesheetForCurrentRoom,
      ),
      hash,
      state.disabled,
      room,
      uncolourised,
      nervousBob,
    ),
    renderProps: changedRenderProps,
  };
};

// directional, not animated, stacked (base)
const elephantAndMonkeyAppearance: ItemAppearance<
  "elephant" | "monkey",
  DirectionalMonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { type, state },
    general: { spritesheets, cameraAngle },
  },
  currentRendering,
}) => {
  const changedRenderProps = directionalRenderPropsIfChanged(
    state,
    cameraAngle,
    isReflection,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    return "no-update";
  }

  return {
    output: headOnFlashingBase(
      `${type}.d${changedRenderProps.resolvedFacingArtIndexXy4}`,
      isReflection,
      state,
      changedRenderProps.flipX,
      spritesheets.spritesheetForCurrentRoom,
    ),
    renderProps: changedRenderProps,
  };
};

// not directional, not animated, but different if 'walking' towards the player
const homingBotAppearance: ItemAppearance<
  "homingBot",
  HomingBotRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { state },
    general: { spritesheets, cameraAngle },
  },
  currentRendering,
}) => {
  const { disabled, busyLickingDoughnutsOffFace } = state;
  const walking = !xyEqual(state.vels.walking, originXy);
  // the dome base flips on odd quarter turns so its painted highlight
  // stays on its world side (light source fixed in the world):
  const flipX = spriteFlipXAtAngle(cameraAngle);
  const currentlyRenderedProps = currentRendering?.renderProps;

  if (
    currentlyRenderedProps !== undefined &&
    busyLickingDoughnutsOffFace ===
      currentlyRenderedProps.busyLickingDoughnutsOffFace &&
    disabled === currentlyRenderedProps.disabled &&
    walking === currentlyRenderedProps.walking &&
    flipX === currentlyRenderedProps.flipX
  ) {
    return "no-update";
  }
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;

  return {
    output: createSprite(
      isAnimating(state) ?
        {
          animationId: monsterVariantId(
            walking ? "headlessBase.flash" : "headlessBase.scan",
            isReflection,
            state,
          ),
          flipX,
          spritesheet,
        }
      : {
          textureId: monsterVariantId("headlessBase", isReflection, state),
          flipX,
          spritesheet,
        },
    ),
    renderProps: { disabled, busyLickingDoughnutsOffFace, walking, flipX },
  };
};

// not directional, animated
const helicopterBugAppearance: ItemAppearance<
  "helicopterBug",
  MonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { hash, state },
    room,
    general: { paused, spritesheets, spritesheetMeta },
  },
  currentRendering,
}) => {
  const uncolourised = spritesheetMeta.isUncolourisedOf !== undefined;
  // a spinning form gains nothing from the world-fixed lighting flip:
  const changedRenderProps = renderPropsIfChanged(
    state,
    false,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    bobbed(
      currentRendering!.output!,
      hash,
      state.disabled,
      room,
      uncolourised,
      nervousBob,
    );
    return "no-update";
  }
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;

  return {
    output: bobbed(
      createSprite(
        isAnimating(state) ?
          ({
            animationId: monsterVariantId("helicopterBug", isReflection, state),
            spritesheet,
            paused,
            startFramePhase: hash,
          } satisfies AnimatedCreateSpriteOptions)
        : {
            textureId: monsterVariantId("helicopterBug.1", isReflection, state),
            spritesheet,
          },
      ),
      hash,
      state.disabled,
      room,
      uncolourised,
      nervousBob,
    ),
    renderProps: changedRenderProps,
  };
};

// not directional, animated
const dalekAppearance: ItemAppearance<"dalek", MonsterRenderProps> = ({
  renderContext: {
    isReflection,
    item: { hash, state },
    room,
    general: { paused, spritesheets, cameraAngle },
  },
  currentRendering,
}) => {
  // a shaded solid, so flips to keep its painted lighting on its world side:
  const changedRenderProps = renderPropsIfChanged(
    state,
    spriteFlipXAtAngle(cameraAngle),
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    return "no-update";
  }
  const { flipX } = changedRenderProps;
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;

  return {
    output: createSprite(
      isAnimating(state) ?
        ({
          animationId: monsterVariantId(
            dalekAnimationId(room, spritesheet),
            isReflection,
            state,
          ),
          flipX,
          spritesheet,
          paused,
          startFramePhase: hash,
        } satisfies AnimatedCreateSpriteOptions)
      : {
          textureId: monsterVariantId("dalek.1", isReflection, state),
          flipX,
          spritesheet,
        },
    ),
    renderProps: changedRenderProps,
  };
};

// not directional, animated, stacked (base)
const bubbleRobotAppearance: ItemAppearance<
  "bubbleRobot",
  MonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { hash, state },
    room,
    general: { paused, spritesheets, spritesheetMeta, cameraAngle },
  },
  currentRendering,
}) => {
  const uncolourised = spritesheetMeta.isUncolourisedOf !== undefined;
  // the dome base is a shaded solid, so flips to keep its painted lighting on
  // its world side:
  const changedRenderProps = renderPropsIfChanged(
    state,
    spriteFlipXAtAngle(cameraAngle),
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    topBobbed(
      currentRendering!.output!,
      hash,
      state.disabled,
      room,
      uncolourised,
      relaxedBob,
    );
    return "no-update";
  }
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;

  return {
    output: topBobbed(
      createStackedSprites({
        top:
          isAnimating(state) ?
            {
              animationId: monsterVariantId(
                "bubbles.blueGreen",
                isReflection,
                state,
              ),
              startFramePhase: hash,
              paused,
              spritesheet,
            }
          : {
              textureId: monsterVariantId(
                "bubbles.blueGreen.1",
                isReflection,
                state,
              ),
              spritesheet,
            },
        bottom: {
          textureId: monsterVariantId("headlessBase", isReflection, state),
          flipX: changedRenderProps.flipX,
          spritesheet,
        },
      }),
      hash,
      state.disabled,
      room,
      uncolourised,
      relaxedBob,
    ),
    renderProps: changedRenderProps,
  };
};

// not directional, stacked (bubbles)
const emperorsGuardianAppearance: ItemAppearance<
  "emperorsGuardian",
  MonsterRenderProps
> = ({
  renderContext: {
    isReflection,
    item: { hash, state },
    room,
    general: { paused, spritesheets, spritesheetMeta },
  },
  currentRendering,
}) => {
  const uncolourised = spritesheetMeta.isUncolourisedOf !== undefined;
  // bubbles gain nothing from the world-fixed lighting flip:
  const changedRenderProps = renderPropsIfChanged(
    state,
    false,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    topBobbed(
      currentRendering!.output!,
      hash,
      state.disabled,
      room,
      uncolourised,
      relaxedBob,
    );
    return "no-update";
  }
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;
  const animating = isAnimating(state);

  return {
    output: topBobbed(
      createStackedSprites({
        top:
          animating ?
            {
              // the guardian is doughnut-immune, so it never takes
              // the doughnutted recolour:
              animationId: variantTextureId(
                "emperorsGuardian",
                isReflection,
                false,
                state.disabled,
                false,
              ),
              spritesheet,
            }
          : {
              textureId: variantTextureId(
                "emperorsGuardian.1",
                isReflection,
                false,
                state.disabled,
                false,
              ),
              spritesheet,
            },
        bottom:
          animating ?
            {
              animationId: monsterVariantId(
                "bubbles.cold",
                isReflection,
                state,
              ),
              spritesheet,
              paused,
            }
          : {
              textureId: monsterVariantId(
                "bubbles.cold.1",
                isReflection,
                state,
              ),
              spritesheet,
            },
      }),
      hash,
      state.disabled,
      room,
      uncolourised,
      relaxedBob,
    ),
    renderProps: changedRenderProps,
  };
};

// not directional, animated bubbles
const emperorAppearance: ItemAppearance<"emperor", MonsterRenderProps> = ({
  renderContext: {
    isReflection,
    item: { state },
    general: { paused, spritesheets },
  },
  currentRendering,
}) => {
  // bubbles gain nothing from the world-fixed lighting flip:
  const changedRenderProps = renderPropsIfChanged(
    state,
    false,
    currentRendering?.renderProps,
  );
  if (changedRenderProps === undefined) {
    return "no-update";
  }
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;

  return {
    output: createSprite(
      isAnimating(state) ?
        {
          animationId: monsterVariantId("bubbles.cold", isReflection, state),
          spritesheet,
          paused,
        }
      : {
          textureId: monsterVariantId("bubbles.cold.1", isReflection, state),
          spritesheet,
        },
    ),
    renderProps: changedRenderProps,
  };
};

/**
 * the appearance of each type of monster
 */
export const monsterAppearances = {
  bubbleRobot: bubbleRobotAppearance,
  computerBot: computerBotAppearance,
  cyberman: cybermanAppearance,
  dalek: dalekAppearance,
  elephant: elephantAndMonkeyAppearance,
  elephantHead: elephantHeadAppearance,
  emperor: emperorAppearance,
  emperorsGuardian: emperorsGuardianAppearance,
  helicopterBug: helicopterBugAppearance,
  homingBot: homingBotAppearance,
  monkey: elephantAndMonkeyAppearance,
  skiHead: skiHeadAppearance,
  turtle: turtleAppearance,
} satisfies { [T in MonsterItemType]: ItemAppearanceOutsideView<T> };
