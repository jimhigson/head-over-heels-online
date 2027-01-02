import { blockSizePx } from "../../model/blockSizePx";
import { defaultRoomHeightBlocks } from "../../model/defaultRoomHeightBlocks";
import type { ItemInPlayType } from "../../model/itemInPlay/ItemInPlay";
import type { CharacterName } from "../../model/modelTypes";
import { zxSpectrumFrameRate } from "../../originalGame";
import { wallTileSize } from "../../sprites/spritesheet/spritesheetData/textureSizes";
import { transformObject } from "../../utils/transformObject";

export { blockSizePx, defaultRoomHeightBlocks };

const onePxPerFrameInOriginalGamePxPerMs = zxSpectrumFrameRate / 1_000;

export const playerWalkAcceldPixPerMsSq = {
  // keep these the same so long as we are relying on walk distance at the start of
  // the walk to decide if we should turn around on the spot or walk a single pixel
  head: 0.000_15,
  heels: 0.000_15,
};

/**
 * The simulation can't run slower than this rate (80fps) even if the graphics are running
 * slower than this. By keeping the physics on the faster side, issues are avoided such as
 * being able to jump slightly higher at lower frame rates (otherwise some jumps onto platforms
 * are doable at lower frame rates but not at higher ones)
 *
 * The issue is that jumping at lower frame rates, even though the vertical veolcity is reduced
 * by acceleration * deltaMs, (semi-implicit Euler integration) because velocity is applied
 * before the velocity is reduced, lower frame rates still have more time at the greater velocity.
 *
 * 110 Hz ensures 3 sub-ticks per frame at 60fps
 */
export const maxSubTickDeltaMs = 1_000 / 110;

/** 
  acceleration due to gravity while jumping, in m/s²
  setting to zero gives the old, linear jump behaviour. Higher figures mean
  more contrast between initial jump speed and average jump speed
 */
export const fallG = 0.000_2;

export const terminalVelocityPixPerMs = {
  // head glides at height of two blocks per second
  glide: (blockSizePx.z * 2) / 1_000,
  // everyone else tops out at 2px/sec in original game
  //others: pxPerFrameSpeed(-2),
  fall: (blockSizePx.z * 6) / 1_000,
};

// the lift moves much faster than the original game, but also slows down much
// more to let player on or off at the top or bottom of its movement. This makes
// the game play though faster, while also not making it harder to get on or off
// the lift
export const maxLiftAcc = fallG * 0.1;
export const maxLiftSpeed = terminalVelocityPixPerMs.fall * 0.85;

// the collision orders items' behaviours take - lower is collided with sooner:

/**
 * least impactful to touch
 */
export const collisionOrderLeastImpactful = 5;
/**
 * the game plays better when switches are easier to touch than the blocks
 * they control (eg, pen3)
 */
export const collisionOrderToggledOnTouch = 10;
/**
 * putting doorframe earlier than wall would make doorways easier to walk into
 * (since hitting both a doorframe and wall simultaneously would preferentially
 * collide with the doorframe) - but it also means that when sliding down walls,
 * it is possible to stand on top of the doorframe
 */
export const collisionOrderDoorFrame = 15;
/**
 * balls can be more impactful, but by putting them before block,
 * it is easier to knock balls off of towers in rooms like egyptus8,
 * which is fun!
 */
export const collisionOrderKnockable = 18;
/**
 * plain solid items with no impact on touching them, eg blocks, floors and lamps
 */
export const collisionOrderPlainSolid = 20;
/**
 * moved by pushing, carrying or their own power
 */
export const collisionOrderMoveable = 30;
/**
 * conveyors and joysticks, and charles, who joysticks steer
 */
export const collisionOrderMovementControl = 40;
export const collisionOrderPlayable = 50;
export const collisionOrderCollectable = 80;
export const collisionOrderProjectile = 90;
/**
 * slightly preferential to deadly blocks
 * since they are safe to touch from the sides
 * (in original game they are the same - deadly from any direction)
 */
export const collisionOrderDeadlyFromAbove = 98;
/**
 * deadly items are the most impactful to touch
 */
export const collisionOrderDeadly = 100;
/**
 * things that are not actually possible to touch
 */
export const collisionOrderUntouchable = 200;

// the tick orders items' behaviours take - lower is ticked sooner:

/**
 * ticked first of all - can push anything without slowing down
 */
export const tickOrderLift = -4;
export const tickOrderPlayable = -3;
export const tickOrderMonster = -2;
/**
 * everything without a tick order of its own
 */
export const tickOrderDefault = 0;
/**
 * plain solid items, eg blocks, walls and floors - ticked last of all
 */
export const tickOrderPlainSolid = 1;

/** relative masses, for pushing and for recoil when jumping */
export const defaultItemMass = 1;
export const heavyItemMass = 4;
// slows to ~70% when pushing a default-mass item up
export const liftMass = 3;

/**
 * when heels jumps forwards, instantly gets this fraction of her max speed forward,
 * so she isn't jumping straight up
 */
export const heelsJumpForwardSpeedFraction = 0.8;
/**
 * when heels jumps, she instantly gets the max walk speed as the forward
 * vector
 */
export const heelsJumpForwardDecel = 0.001;

const originalMoveSpeedMultiples = {
  // original game timed at 5s to move 8 blocks
  head: 1,
  heels: 2,
  charles: 1,
  // moved diagonally in a (1, 1) vector in original - that gives us √2 px per frame
  dalek: Math.SQRT2,
  // moved at different speeds in original depending on direction:
  //    * orthogonally eg (0,1)
  //    * diagonally in a (1, 1) vector  -
  //    that gives us 1 or √2 px per frame - take the average
  //    (about 1.2, or a mid-speed item)
  bubbleRobot: (Math.SQRT2 + 1) / 2,
  cyberman: 1,
  skiHead: 1,
  helicopterBug: 1,
  homingBot: 2,
  monkey: 1,
  elephant: 1,
  elephantHead: 0,
  emperor: 1,
  // needs to be quite fast, or he is possible to run around using
  // analogue control. This seems to be fast enough.
  emperorsGuardian: Math.SQRT2,

  computerBot: 1,
  turtle: 1,
  // would be 2 as per original, but then ball can't make it past the
  // three enemies in #blacktooth37 in the remake - speed it up to 2+5/8 speed
  ball: 2.625,
  firedDoughnut: 2,
  movingPlatform: 1,
  floatingText: 1,
} as const satisfies Partial<Record<CharacterName | ItemInPlayType, number>>;

export const originalMoveSpeedPixPerMs = transformObject(
  originalMoveSpeedMultiples,
  ([name, multiple]) => [name, multiple * onePxPerFrameInOriginalGamePxPerMs],
);

// originalMoveSpeedPixPerMs gives the speed in the original game, but let's speed the slower items up while
// keeping the faster ones the same
export const moveSpeedPixPerMs = transformObject(
  originalMoveSpeedMultiples,
  // linearly adjust to make slower items faster, but keep faster ones the same,
  // to not make them harder to control. The original game had to have integer
  // speeds, but this makes the slower items too slow
  //    1 -> 1.2
  //    2 -> 2    (still 1.666x the 1 speed items)
  ([name, s]) => [
    name,
    //s * onePxPerFrameInOriginalGamePxPerMs,
    (s * 0.8 + 0.4) * onePxPerFrameInOriginalGamePxPerMs,
  ],
);

/**
 * how much faster than its normal walking speed is an item allowed to go?
 * This prevents extremely fast travel if an item is on a moving platform
 * and also walking in the direction of the platform they are on.
 * True, this could be called less realistic, but the very fast movement
 * in this case looks weird. Maybe its just air resistance anyway 🤷‍♂️
 */
export const maximumSpeedCoefficient = 1.5;

// n px per frame in original game;
const pxPerFrameSpeed = (pxPerFrame: number = 1) =>
  (pxPerFrame * zxSpectrumFrameRate) / 1_000;

export const conveyorSpeedPixPerMs = pxPerFrameSpeed();

// original game jumps were 2px per 1/25s frame. Kept things nice and simple and integer-y!
export const originalGameJumpPxPerFrame = 2;

/**
 * as a variable frame rate simulations, we suffer from being able to jump
 * slightly higher than intended, especially at the lowest supported physics
 * tick rate (80Hz).
 *
 * The jumping mechanics takes this number off the target jump height when
 * calculating the initial jump velocity. Since the game was originally created
 * and play-tested without that deduction, we add it back on here to restore
 * to the original playability
 */
export const jumpFudge = 1.1;
export const playerJumpHeightPx = {
  // head can jump almost 3 blocks high
  head: blockSizePx.z * 2.6 + jumpFudge,
  // needs to allow to bridge 2-block gaps for #blacktooth83tofreedom,
  // including at high frame rates:
  heels: blockSizePx.z + 1 + jumpFudge,
};

/** how long (in ms) a shield bunny lasts for */
export const shieldDuration = 60_000;

export const originalGameStartingLives = 8;

export const switchCharacterHighlightTime = 750;
/**
 * how long to be invincible for after dying and starting the next life?
 * just long enough to not allow a skip in #blacktooth80 in the original
 * campaign
 */
export const afterDeathInvulnerabilityTime = 1_500;
/** how quickly to flash after dying? */
export const afterDeathInvulnerabilityFlashPeriod = 200;
/** how long to flash for, as a fraction of the flash period */
export const afterDeathInvulnerabilityFlashPhaseDuration = 0.25;

/**
 * how long after releasing a button does it act, and render as 'up'?
 * this is needed because otherwise, instantaneously jumping on and off a button
 * would make it act for a single sub-frame, and also never render
 */
export const buttonStayPressedAfterReleasePeriod = 150;

/**
 * the deepest recursion in the game can go - ie, the longest chain of
 * items pushing items pushing items
 */
export const maxPushRecursionDepth = 8;

// nominal wall-face parallelogram height (per screen column): the tile height
// minus the isometric shear (w/2).
export const wallFaceHeightPx = wallTileSize.h - wallTileSize.w / 2;

// the practical limit of how high an item can go in a room. Considered to be unreachable
export const veryHighZ = 9_999;

/**
 * give a few more frames where the player can still jump after walking off (or otherwise leaving)
 * a surface
 */
export const coyoteTime = 1_000 / 12;

export const switchMinTimeBetweenToggleMs = 100;

/**
 * how many ms need to elapse after walking input ends before the next walking
 * input will continue at the speed from when previously stopped? Compensates for
 * how when changing direction the old directions's input sometimes stops a little
 * before the new one starts - otherwise player that was already moving would have
 * to accelerate up to full speed again
 */
export const walkResumeGraceTime = 120;

/**
 * For Head - if fire is press and held, how long until we next fire?
 * Limit not applied to repeatedly hitting the key
 */
export const doughnutsAutofireRate = 500;

/**
 * the width of a light beam's cross-section, in world px.
 *
 * At least a full block is required to work as a 'pen' from the inside
 * so that the mirror can't be touched by a monster inside the pen
 */
export const lightBeamWidthPx = blockSizePx.x;

/**
 * the height of a light beam's cross-section, in world px
 */
export const lightBeamHeightPx = 8;

/**
 * how far, in world px, a mirror can be out of line with a light beam (across
 * the beam, either way) and still reflect it
 */
export const maxMirrorMisalignmentPx = 4;

/**
 * how near the player has to be (in blocks) to wake something, by default
 */
export const defaultWakeIfNearRadiusBlocks = 3;

/**
 * how near the player has to be (in blocks) for something to walk towards
 * them, by default
 */
export const defaultWalkTowardsRadiusBlocks = 3;
