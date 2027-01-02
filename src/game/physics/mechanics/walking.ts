import { itemBehaviourKey } from "../../../model/itemInPlay/ItemInPlay";
import type { PlayableItem } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { CharacterName } from "../../../model/modelTypes";
import type { RoomState } from "../../../model/RoomState";
import {
  getEffectivelyStandingOnItemIdForPlayable,
  stoodOnItem,
} from "../../../model/stoodOnItemsLookup";
import { epsilon } from "../../../utils/epsilon";
import { neverTime } from "../../../utils/neverTime";
import { accelerateToSpeed2 } from "../../../utils/vectors/accelerateUpToSpeed";
import { rotateXyzByInverseCameraAngle } from "../../../utils/vectors/cameraAngleVectors";
import {
  lengthXy,
  lengthXyz,
  originXy,
  originXyz,
  scaleXyz,
  subXyz,
  unitVector,
  xyEqual,
  type Xyz,
  xyzEqual,
} from "../../../utils/vectors/vectors";
import type { GameState } from "../../gameState/GameState";
import { fastStepsRemaining } from "../../gameState/gameStateSelectors/selectPickupAbilities";
import type { PressStatus } from "../../input/InputStateTracker";
import { currentQuarterCameraAngle } from "../../mainLoop/tickCameraTransition";
import type { Mechanic, MechanicResult } from "../MechanicResult";
import {
  heelsJumpForwardDecel,
  heelsJumpForwardSpeedFraction,
  moveSpeedPixPerMs,
  originalMoveSpeedPixPerMs,
  playerWalkAcceldPixPerMsSq,
  walkResumeGraceTime,
} from "../mechanicsConstants";

const stopWalking = {
  movementType: "vel",
  vels: { walking: originXyz },
} as const satisfies MechanicResult<CharacterName, string, string>;

export const walking: Mechanic<CharacterName> = <
  RoomId extends string,
  RoomItemId extends string,
>(
  playableItem: PlayableItem<CharacterName, RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
  gameState: GameState<RoomId>,
  deltaMS: number,
): MechanicResult<CharacterName, RoomId, RoomItemId> => {
  // we wrap walking implementation and add analysis of how far walked etc
  const result = walkingImpl(playableItem, room, gameState, deltaMS);

  if (result.movementType === "vel" && result.vels.walking !== undefined) {
    // add the gameWalkDistance
    const speed = lengthXyz(result.vels.walking);

    result.stateDelta = {
      ...result.stateDelta,
      walkDistance:
        speed === 0 ? 0 : playableItem.state.walkDistance + speed * deltaMS,
    };

    if (
      playableItem.type === "head" &&
      // head's walk distance is only counted when standing on something,
      // since this is only really collected for the sake of counting down
      // fast steps, and they don't tick down while in the air:
      playableItem.state.standingOnItemId !== null
    ) {
      result.stateDelta = {
        ...result.stateDelta,
        gameWalkDistance: playableItem.state.gameWalkDistance + speed * deltaMS,
      };
    }
  }

  if (
    playableItem.state.action === "idle" &&
    result.movementType === "vel" &&
    result.vels.walking !== undefined &&
    !xyzEqual(result.vels.walking, originXyz)
  ) {
    result.stateDelta = {
      ...result.stateDelta,
      walkStartFacing: playableItem.state.direction,
    };
  }

  // detect stopping walking - record speed to take up next time
  const prevWalkSpeed = lengthXy(playableItem.state.vels.walking);
  if (
    result.movementType === "vel" &&
    xyEqual(originXy, result.vels.walking ?? originXy) &&
    prevWalkSpeed > 0
  ) {
    result.stateDelta = {
      ...result.stateDelta,
      stoppedWalkingAtGameTime: gameState.gameTime,
      stoppedWalkingSpeed: prevWalkSpeed,
    };
  }

  return result;
};

/**
 * implementation of the mechanic for walking, but also gliding and
 * (head) changing direction mid-air
 */
const walkingImpl = <RoomId extends string, RoomItemId extends string>(
  playableItem: PlayableItem<CharacterName, RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
  gameState: GameState<RoomId>,
  deltaMS: number,
): MechanicResult<CharacterName, RoomId, RoomItemId> => {
  const { inputStateTracker, currentCharacterName, gameTime } = gameState;
  // input is relative to the quarter angle the camera is visually closest to
  // - mid-turn this flips at the visual midpoint, not when the turn starts:
  const cameraAngle = currentQuarterCameraAngle(gameState);
  const {
    type,
    state: {
      action,
      autoWalk,
      direction,
      teleporting,
      walkDistance,
      walkStartFacing,
      stoppedWalkingAtGameTime,
      stoppedWalkingSpeed,
      vels: { walking: previousWalkingVel, gravity: gravityVel },
    },
  } = playableItem;

  const effectivelyStandingOnItemId = getEffectivelyStandingOnItemIdForPlayable(
    room,
    playableItem.state,
  );

  const isCurrentCharacter = currentCharacterName === playableItem.id;
  // we allow autowalking when character isn't current, so the walking should still be run,
  // but the input is always empty so all other walking should be cut off"
  const jumpInput: PressStatus =
    isCurrentCharacter ?
      inputStateTracker.currentActionPress("jump")
    : "released";
  const inputVector = inputStateTracker.directionVector;
  const directionInput: Xyz =
    (
      // not the current character = no input
      !isCurrentCharacter ||
      // no input (the common idle frame): nothing to rotate, no allocation:
      xyzEqual(inputVector, originXyz)
    ) ?
      originXyz
      // the direction input is relative to the screen, so rotate it by the
      // inverse of the camera rotation to get a world-space walk direction:
    : rotateXyzByInverseCameraAngle(inputVector, cameraAngle);

  const isFalling = effectivelyStandingOnItemId === null && gravityVel.z < 0;
  const hasFastSteps =
    type === "head" &&
    fastStepsRemaining(playableItem.state) > 0 &&
    effectivelyStandingOnItemId !== null;

  const useSpeedOfCharacter =
    type === "headOverHeels" ?
      // falling (gliding) horizontal movement is at head's speed, not sped up by heels:
      isFalling ? "head"
        // heels does the walking for headOverHeels, so we need to use the heels walking speed:
      : "heels"
    : hasFastSteps ?
      // head fast-walking is effectively heels:
      "heels"
      // no special-case, use player's natural speed:
    : type;

  const walkVector = autoWalk ? direction : directionInput;

  const maxWalkSpeed = (
    effectivelyStandingOnItemId === null ?
      // to keep jump distances consistent, move at the original game's speed
      // while jumping - this is needed to keep original game rooms playing
      // like the original
      originalMoveSpeedPixPerMs
    : moveSpeedPixPerMs)[useSpeedOfCharacter];

  if (teleporting !== null || action === "death") {
    // do not walk while teleporting or showing dying animation:
    return stopWalking;
  }

  // handle 'walking' while ascending/falling:
  if (type === "heels") {
    if (effectivelyStandingOnItemId === null) {
      // heels is not standing on anything
      if (playableItem.state.jumped) {
        // heels jumped - mandatory forward motion while jumping, but decelerates:
        return {
          movementType: "vel",
          vels: {
            walking: subXyz(
              previousWalkingVel,
              scaleXyz(previousWalkingVel, heelsJumpForwardDecel * deltaMS),
            ),
          },
          stateDelta: {
            action:
              isFalling ? "falling"
                // heels 'moves' while ascending in a jump (walk animation):
              : "jumping",
          },
        };
      }
      // heels walked off something, should always fall vertically (zero motion here)
      return {
        movementType: "vel",
        vels: {
          walking: originXyz,
        },
        stateDelta: {
          action: "falling",
        },
      };
    }
    if (jumpInput !== "released") {
      // standing on something and jumping - mandatory forwards motion
      const jumpDirectionXy = unitVector(
        xyEqual(walkVector, originXy) ? direction : walkVector,
      );
      const effectivelyStandingOn = stoodOnItem(
        effectivelyStandingOnItemId,
        room,
      );
      const isBoostedJump =
        effectivelyStandingOn[itemBehaviourKey].jumpBoostPx > 0;

      // what fraction of maximum walking speed to apply forwards
      // while making this jump:
      const walkJumpFraction =
        isBoostedJump ? 1 : heelsJumpForwardSpeedFraction;
      return {
        movementType: "vel",
        vels: {
          walking: scaleXyz(
            { ...jumpDirectionXy, z: 0 },
            maxWalkSpeed * walkJumpFraction,
          ),
        },
        stateDelta: { direction: jumpDirectionXy },
      };
    }
  }

  const hasWalkVector = lengthXyz(walkVector) !== 0;

  if (hasWalkVector) {
    if (isFalling) {
      // head's 'walking' to glide while falling - this has no accel
      // and is always max walking speed (to help get into small gaps):
      return {
        movementType: "vel",
        vels: {
          walking: scaleXyz({ ...walkVector, z: 0 }, maxWalkSpeed),
        },
        stateDelta: {
          direction: walkVector,
          action: "falling",
        },
      };
    }
    // normal walking on the ground:

    if (
      // starting walking from stopped:
      lengthXy(previousWalkingVel) < epsilon &&
      // previously stopped walking recently:
      (stoppedWalkingAtGameTime ?? neverTime) + walkResumeGraceTime >
        gameTime &&
      (stoppedWalkingSpeed ?? 0) > epsilon
    ) {
      if (import.meta.env.DEV) {
        console.log("keep speed grace");
      }
      //resuming walking after a very short stop - this means we can resume at the old speed:
      return {
        movementType: "vel",
        vels: {
          // assuming walkVector is a unit vector here
          walking: scaleXyz(walkVector, stoppedWalkingSpeed!),
        },
        stateDelta: {
          direction: walkVector,
          action: "moving",
        },
      };
    }

    return {
      movementType: "vel",
      vels: {
        walking: accelerateToSpeed2({
          vel: previousWalkingVel,
          acc: playerWalkAcceldPixPerMsSq[useSpeedOfCharacter],
          deltaMS,
          maxSpeed: maxWalkSpeed,
          unitD: walkVector,
          minSpeed: 0,
        }),
      },
      stateDelta: {
        direction: walkVector,
        action: "moving",
      },
    };
  }

  if (walkDistance > 0 && walkDistance < 1) {
    // stopped walking, having moved some distance but less than a pixel
    const targetDistance =
      xyzEqual(walkStartFacing, direction) ?
        // one pixel is the minimum move distance so add on the remaining to round up to a pixel:
        1
        // turning around without walking forward - we will put the player back to their
        // starting position.
      : 0;

    return {
      movementType: "position",
      posDelta: scaleXyz(direction, targetDistance - walkDistance),
      stateDelta: {
        action: isFalling ? "falling" : "idle",
        walkDistance: 0,
        direction,
      },
    };
  }

  return {
    movementType: "vel",
    vels: {
      walking: originXyz,
    },
    stateDelta: { action: isFalling ? "falling" : "idle" },
  };
};
