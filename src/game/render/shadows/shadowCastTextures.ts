import type { DoorLegsHalf } from "../../../sprites/spritesheet/spritesheetData/scenerySpritesheetData";
import { octantIndexOfDirection } from "../../../utils/vectors/octantIndexOfDirection.ts" with { type: "macro" };
import type { AxisXy } from "../../../utils/vectors/vectors";
import type { ShadowCastSpriteOptions } from "../ShadowCastSpriteOptions";

export const shadowLift: ShadowCastSpriteOptions = Object.freeze({
  animationId: "shadow.lift",
});

export const shadowSmallBlock: ShadowCastSpriteOptions = Object.freeze({
  textureId: "shadow.smallBlock",
});

export const shadowSmallRound: ShadowCastSpriteOptions = Object.freeze({
  textureId: "shadow.smallRound",
});

export const shadowFullBlock: ShadowCastSpriteOptions = Object.freeze({
  textureId: "shadow.fullBlock",
});

export const shadowFullBlockFlipX: ShadowCastSpriteOptions = Object.freeze({
  textureId: "shadow.fullBlock",
  flipX: true,
});

// the barrier shadow art is drawn for a y-axis barrier; the x-axis variant is
// the same art flipped. Which axis the barrier renders along swaps on odd
// quarter camera turns, so the flip must swap with it:
export const shadowBarrier: ShadowCastSpriteOptions = Object.freeze({
  textureId: `shadow.barrier.d${octantIndexOfDirection("away")}`,
  flipsOnOddQuarterCameraTurns: true,
});

export const shadowBarrierFlipX: ShadowCastSpriteOptions = Object.freeze({
  textureId: `shadow.barrier.d${octantIndexOfDirection("away")}`,
  flipX: true,
  flipsOnOddQuarterCameraTurns: true,
});

export const shadowScroll: ShadowCastSpriteOptions = Object.freeze({
  textureId: "shadow.scroll",
});

export const shadowPlayable: ShadowCastSpriteOptions = Object.freeze({
  textureId: "shadow.playable",
});

export const shadowWallCorner: ShadowCastSpriteOptions = Object.freeze({
  textureId: "shadow.wallCorner",
});

/**
 * shadow textures baked for the wall's physical axis at the base angle; the
 * shadow renderer flips them when the camera rotates onto an odd quarter turn
 */
export const shadowWallY: ShadowCastSpriteOptions = Object.freeze({
  textureId: `shadow.wall.d${octantIndexOfDirection("away")}`,
  flipsOnOddQuarterCameraTurns: true,
});

export const shadowWallX: ShadowCastSpriteOptions = Object.freeze({
  textureId: `shadow.wall.d${octantIndexOfDirection("away")}`,
  flipX: true,
  flipsOnOddQuarterCameraTurns: true,
});

const doorFloatingThresholdShadow = (
  axis: AxisXy,
  /**
   * the half of the door that each of its blocks is, from the block at its position
   */
  halves: readonly DoorLegsHalf[],
): ShadowCastSpriteOptions =>
  Object.freeze({
    subSpriteVariations: (x: number, y: number) => ({
      textureId: `shadow.door.floatingThreshold.d${octantIndexOfDirection(
        "away",
      )}.${halves[axis === "x" ? x : y]}` as const,
    }),
    flipX: axis === "x",
    flipsOnOddQuarterCameraTurns: true,
  });

const doorFloatingThresholdShadowsOnAxis = (axis: AxisXy) => ({
  near: doorFloatingThresholdShadow(axis, ["near"]),
  far: doorFloatingThresholdShadow(axis, ["far"]),
  nearThenFar: doorFloatingThresholdShadow(axis, ["near", "far"]),
  farThenNear: doorFloatingThresholdShadow(axis, ["far", "near"]),
});

/**
 * the shadows of door thresholds without legs, by the door's along-wall axis
 * and which halves of the door the threshold is under
 */
export const shadowDoorFloatingThresholds = {
  x: doorFloatingThresholdShadowsOnAxis("x"),
  y: doorFloatingThresholdShadowsOnAxis("y"),
};

/**
 * shadow textures baked for the door's physical axis at the base angle; the
 * shadow renderer flips them when the camera rotates onto an odd quarter turn
 */
export const shadowDoorFrameTopY: ShadowCastSpriteOptions = Object.freeze({
  textureId: `shadow.doorFrame.top.d${octantIndexOfDirection("away")}`,
  flipsOnOddQuarterCameraTurns: true,
});

export const shadowDoorFrameTopX: ShadowCastSpriteOptions = Object.freeze({
  textureId: `shadow.doorFrame.top.d${octantIndexOfDirection("away")}`,
  flipX: true,
  flipsOnOddQuarterCameraTurns: true,
});
