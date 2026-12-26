import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { TypeOrValue } from "../../../model/json/getTypeOrValue";
import type { LocomotiveItemType } from "../../../model/json/itemConfigEnumerableValuesTable";
import type { JsonLocomotion } from "../../../model/json/utilityJsonConfigTypes";
import { characterNames } from "../../../model/modelTypes";
import type { RoomState } from "../../../model/RoomState";
import { selectHasAllPlanetCrowns } from "../../../store/slices/gameMenus/gameMenusSelectors";
import { store } from "../../../store/store";
import { emptyObject } from "../../../utils/empty";
import { nonZero } from "../../../utils/epsilon";
import { hashNumberToNumber0to1 } from "../../../utils/maths/hashing";
import { smoothstep } from "../../../utils/maths/maths";
import {
  unitVectors,
  unitVectorsXy8Octants,
} from "../../../utils/vectors/unitVectors";
import {
  areInSameDirection,
  directionsXy4,
  directionsXy8,
  directionsXyDiagonal,
  type DirectionXy8,
  lengthXy,
  nonZeroClosestDirectionIndexXy4,
  originXy,
  originXyz,
  perpendicularAxisXy,
  scaleXyz,
  squareDistanceXyBetweenBoxCentres,
  subXy,
  unitVector,
  xyEqual,
  xyzEqual,
} from "../../../utils/vectors/vectors";
import type { GameState } from "../../gameState/GameState";
import type { ItemTouchEvent } from "../../physics/handleTouch/ItemTouchEvent";
import {
  type MechanicResult,
  unitMechanicalResult,
} from "../../physics/MechanicResult";
import {
  blockSizePx,
  defaultWalkTowardsRadiusBlocks,
  moveSpeedPixPerMs,
} from "../../physics/mechanicsConstants";
import { mtv } from "../../physics/mtv";
import { findClosestPlayable } from "./findClosestPlayable";
import {
  type LocomotiveBehaviourClass,
  type LocomotiveItem,
  type LocomotiveMixin,
  notWalking,
} from "./LocomotiveBehaviour";
import { turnedVector, type TurnStrategy } from "./turnedVector";

// either how long it takes after touching an item to turn around, or how long has to
// pass between turning and turning again, depending on the movement pattern
const turnAroundTime = 150;

const rushTripThreshold = blockSizePx.x / 2;

/**
 * the item's locomotion, as named by its state's `locomotion`
 */
export type Locomotion = TypeOrValue<JsonLocomotion>;

const walkTowardAnalogueIfInSquare = <
  RoomId extends string,
  RoomItemId extends string,
>(
  locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
  // set to true to run away instead of towards player
  opposite: boolean,
): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> => {
  const {
    state: { locomotion, box: moverBox, standingOnItemId },
  } = locomotiveItem;

  if (standingOnItemId === null) {
    return notWalking;
  }

  const closestPlayable = findClosestPlayable(moverBox, room);

  if (closestPlayable === undefined) {
    // no players in this room; stay still - not expecting this in normal play
    return notWalking;
  }

  const minDistance = 2;
  const rampWidth = blockSizePx.x * 0.5;

  const walkTowardsRadius =
    (typeof locomotion === "string" ? undefined : (
      locomotion.walkTowardsRadius
    )) ?? defaultWalkTowardsRadiusBlocks;

  // walks while the player's centre is inside an axis-aligned square around
  // the mover's centre, reaching out walkTowardsRadius blocks:
  const distance = squareDistanceXyBetweenBoxCentres(
    moverBox,
    closestPlayable.state.box,
  );

  if (distance > blockSizePx.x * walkTowardsRadius) {
    return notWalking;
  }

  // slows to a stop as it reaches the player:
  const rangeFactor = smoothstep(
    minDistance,
    minDistance + rampWidth,
    distance,
  );

  if (rangeFactor === 0) {
    return notWalking;
  }

  const vectorXyToClosestPlayer = subXy(closestPlayable.state.box, moverBox);

  const monsterSpeed = moveSpeedPixPerMs[locomotiveItem.type];
  // we allow movement here in arbitrary directions, not in the xy8 directions.
  // in the original game, the monster would move at their normal speed in axis-aligned directions, and sqrt(2) times that
  // in diagonal directions [ie, moving in vector (0,2) or (2,2) pixels in (x,y)]. Instead, I always move the average of these
  // two to keep the end result about the same without any strange-looking speed changes:
  const adjustCoefficient = (1 + Math.SQRT2) / 2;
  const adjustedSpeed = monsterSpeed * adjustCoefficient * rangeFactor;

  const walkVelocity = scaleXyz(
    { ...vectorXyToClosestPlayer, z: 0 },
    (adjustedSpeed / nonZero(lengthXy(vectorXyToClosestPlayer))) *
      (opposite ? -1 : 1),
  );

  return {
    movementType: "vel",
    vels: {
      walking: walkVelocity,
    },
    stateDelta: {
      // this isn't a unit vector, but since the walkVelocity can
      // be (0,0,0) seems safer not to convert it to one - not sure
      // anything uses this for the emperor's guardian anyway.
      direction: walkVelocity,
    },
  };
};

const randomlyChangeDirection = <
  RoomId extends string,
  RoomItemId extends string,
>(
  locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
  { roomTime }: RoomState<RoomId, RoomItemId>,
  deltaMS: number,
  directionNames: Readonly<Array<DirectionXy8>>,
): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> => {
  const {
    state: {
      vels: { walking },
      standingOnItemId,
    },
    hash: itemHash,
  } = locomotiveItem;

  if (standingOnItemId === null) {
    return notWalking;
  }

  const roll = hashNumberToNumber0to1(itemHash + roomTime);

  const produceNewWalk =
    xyzEqual(walking, originXyz) ?
      // standing on something but not walking - start walking, but only if any
      // game time is passing at all: choosing a direction writes it into
      // the state, so a frozen world would still change what is drawn
      deltaMS !== 0
      // change direction probabilistically, about once per second
      // of game time on average
    : roll < deltaMS / 1_000;

  if (!produceNewWalk) {
    return unitMechanicalResult;
  }

  // re-hash the roll for the direction pick: using the roll directly would
  // correlate the pick with the roll passing its threshold (a passing roll is
  // always small, which would nearly always pick the first direction)
  const newDirectionName =
    directionNames[
      Math.floor(hashNumberToNumber0to1(roll) * directionNames.length)
    ];
  const newDirectionUnitVector = unitVectors[newDirectionName];

  if (import.meta.env.MODE === "visual-regression") {
    // turning is the only stochastic decision a monster makes, and it is
    // discrete - two machines agreeing on every input can still land either
    // side of the threshold and part company permanently from that moment.
    // Log the inputs, the moment, and the direction chosen, so a divergence
    // can be traced to the exact item and roomTime rather than inferred from
    // pixels
    console.log(
      `[monster-turn] ${locomotiveItem.id} at roomTime ${roomTime} now facing ${newDirectionName} (hash ${itemHash} roll ${roll} threshold ${deltaMS / 1_000})`,
    );
  }

  return {
    movementType: "vel",
    vels: {
      walking: scaleXyz(
        newDirectionUnitVector,
        moveSpeedPixPerMs[locomotiveItem.type],
      ),
    },
    stateDelta: {
      direction: unitVectors[newDirectionName],
    },
  };
};

// ---- how items walk ----

const PatrolsRandomlyDiagonallyMixin = <B extends LocomotiveBehaviourClass>(
  Base: B,
) =>
  class PatrolsRandomlyDiagonally extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      return randomlyChangeDirection(
        locomotiveItem,
        room,
        deltaMS,
        directionsXyDiagonal,
      );
    }
  };

const PatrolsRandomlyXy8Mixin = <B extends LocomotiveBehaviourClass>(Base: B) =>
  class PatrolsRandomlyXy8 extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      return randomlyChangeDirection(
        locomotiveItem,
        room,
        deltaMS,
        directionsXy8,
      );
    }
  };

const PatrolsRandomlyXy4Mixin = <B extends LocomotiveBehaviourClass>(Base: B) =>
  class PatrolsRandomlyXy4 extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      return randomlyChangeDirection(
        locomotiveItem,
        room,
        deltaMS,
        directionsXy4,
      );
    }
  };

const RushesTowardsPlayerXy4Mixin = <B extends LocomotiveBehaviourClass>(
  Base: B,
) =>
  class RushesTowardsPlayerXy4 extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      {
        state: {
          box,
          vels: { walking },
        },
      }: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      _deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      const speed = moveSpeedPixPerMs["homingBot"];

      if (!xyEqual(walking, originXy)) {
        return {
          movementType: "steady",
        };
      }

      for (let i = 0; i < characterNames.length; i++) {
        const player = room.items[characterNames[i] as RoomItemId] as
          undefined | UnionOfAllItemInPlayTypes<RoomId, RoomItemId>;
        if (player === undefined) {
          continue;
        }

        const vectorXyToPlayer = subXy(player.state.box, box);

        if (Math.abs(vectorXyToPlayer.y) < rushTripThreshold) {
          return {
            movementType: "vel",
            vels: {
              walking: {
                x: vectorXyToPlayer.x > 0 ? speed : -speed,
                y: 0,
                z: 0,
              },
            },
          };
        }

        if (Math.abs(vectorXyToPlayer.x) < rushTripThreshold) {
          return {
            movementType: "vel",
            vels: {
              walking: {
                x: 0,
                y: vectorXyToPlayer.y > 0 ? speed : -speed,
                z: 0,
              },
            },
          };
        }
      }
      return {
        movementType: "steady",
      };
    }
  };

const WalksAlongShortestAxisTowardsPlayerMixin = <
  B extends LocomotiveBehaviourClass,
>(
  Base: B,
) =>
  class WalksAlongShortestAxisTowardsPlayer extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      _deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      const {
        state: { box, standingOnItemId, timeOfLastDirectionChange, direction },
      } = locomotiveItem;

      if (standingOnItemId === null) {
        return notWalking;
      }

      const closestPlayable = findClosestPlayable(box, room);

      if (closestPlayable === undefined) {
        // no players in this room; stay still - not expecting this in normal play
        return unitMechanicalResult;
      }

      if (timeOfLastDirectionChange + turnAroundTime > room.roomTime) {
        // only walk straight, already turned around recently:
        return unitMechanicalResult;
      }

      const vectorXyToClosestPlayer = subXy(closestPlayable?.state.box, box);

      // rule is: go along the axis of shortest distance towards the player, unless it is (close to) zero; then, go along the longer.
      const axisOfShortestDistance =
        (
          Math.abs(vectorXyToClosestPlayer.x) <
          Math.abs(vectorXyToClosestPlayer.y)
        ) ?
          "x"
        : "y";

      const travelAxis =
        (
          Math.abs(vectorXyToClosestPlayer[axisOfShortestDistance]) >
          blockSizePx.x / 4
        ) ?
          axisOfShortestDistance
        : perpendicularAxisXy(axisOfShortestDistance);

      const speed = moveSpeedPixPerMs[locomotiveItem.type];

      const walkVelocity = {
        ...originXyz,
        [travelAxis]: vectorXyToClosestPlayer[travelAxis] > 0 ? speed : -speed,
      };
      const newDirection = unitVector(walkVelocity);

      const changedDirection = !xyEqual(newDirection, direction);
      return {
        movementType: "vel",
        vels: {
          walking: walkVelocity,
        },
        stateDelta: {
          direction: newDirection,
          ...(changedDirection ?
            { timeOfLastDirectionChange: room.roomTime }
          : emptyObject),
        },
      };
    }
  };

const KeepsWalkingInSameDirectionMixin = <B extends LocomotiveBehaviourClass>(
  Base: B,
) =>
  class KeepsWalkingInSameDirection extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      _room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      _deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      const {
        state: {
          direction,
          vels: { walking },
          standingOnItemId,
        },
      } = locomotiveItem;

      if (standingOnItemId === null) {
        return notWalking;
      }

      return (
          xyEqual(walking, originXy) ||
            // walking will usually be in the item's direction, but could have gotten out of
            // sync if a switch/button changed the direction of this item
            !areInSameDirection(walking, direction)
        ) ?
          {
            movementType: "vel",
            vels: {
              walking:
                // ie, we might have fallen and landed and not be walking:
                scaleXyz(direction, moveSpeedPixPerMs[locomotiveItem.type]),
            },
          }
        : unitMechanicalResult;
    }
  };

/**
 * turn towards the player, while staying still - creepy, and doesn't impact
 * gameplay in any way. ie, the stationary elephant heads
 */
const TurnsToPlayerMixin = <B extends LocomotiveBehaviourClass>(Base: B) =>
  class TurnsToPlayer extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      _deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      const {
        state: { box, direction },
      } = locomotiveItem;

      const closestPlayable = findClosestPlayable(box, room);

      if (closestPlayable === undefined) {
        // no players in this room; stay still - not expecting this in normal play
        return unitMechanicalResult;
      }

      const vectorXyToClosestPlayer = subXy(closestPlayable?.state.box, box);

      const newDirection =
        unitVectorsXy8Octants[
          nonZeroClosestDirectionIndexXy4(
            vectorXyToClosestPlayer.x,
            vectorXyToClosestPlayer.y,
          )
        ];

      const changedDirection = !xyEqual(newDirection, direction);

      if (changedDirection) {
        return {
          movementType: "steady",
          stateDelta: {
            direction: newDirection,
          },
        };
      }
      return unitMechanicalResult;
    }
  };

const WalksTowardsAnalogueMixin = <B extends LocomotiveBehaviourClass>(
  Base: B,
) =>
  class WalksTowardsAnalogue extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      _deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      return walkTowardAnalogueIfInSquare(locomotiveItem, room, false);
    }
  };

// ie, emperor's guardian - runs away once all the planets' crowns are collected
const WalksTowardsAnalogueUnlessPlanetCrownsMixin = <
  B extends LocomotiveBehaviourClass,
>(
  Base: B,
) =>
  class WalksTowardsAnalogueUnlessPlanetCrowns extends Base {
    protected override locomote<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      room: RoomState<RoomId, RoomItemId>,
      _gameState: GameState<RoomId>,
      _deltaMS: number,
    ): MechanicResult<LocomotiveItemType, RoomId, RoomItemId> {
      return walkTowardAnalogueIfInSquare(
        locomotiveItem,
        room,
        selectHasAllPlanetCrowns(store.getState()),
      );
    }
  };

// ---- how items react to moving into something solid ----

const TurnsOnTouchMixin =
  (turnStrategy: TurnStrategy) =>
  <B extends LocomotiveBehaviourClass>(Base: B) =>
    class TurnsOnTouch extends Base {
      protected override touchedWhileLocomoting<
        RoomId extends string,
        RoomItemId extends string,
      >(
        locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
        {
          touchedItem: {
            state: { box: touchedItemBox },
          },
          deltaMS,
          room: { roomTime },
        }: ItemTouchEvent<RoomId, RoomItemId>,
      ): void {
        const {
          state: {
            box,
            vels: { walking },
            disabled,
            direction,
          },
          hash: itemHash,
        } = locomotiveItem;

        if (disabled) {
          return;
        }

        locomotiveItem.state.durationOfTouch += deltaMS;

        if (locomotiveItem.state.durationOfTouch < turnAroundTime) {
          return;
        }

        const m = mtv(box, touchedItemBox);

        // purely vertical touches don't change direction:
        if (m.x === 0 && m.y === 0) {
          return;
        }

        const turnRoll = hashNumberToNumber0to1(itemHash + roomTime);

        const newWalking = turnedVector(walking, m, turnStrategy, turnRoll);

        const newDirectionUnscaled =
          newWalking === undefined ?
            // calc direction separately from walk, since walk can be (0,0,0) - usually if the item
            // is falling:
            turnedVector(direction, m, turnStrategy, turnRoll)
          : unitVector(newWalking);

        if (newDirectionUnscaled === undefined) {
          // there is no direction to turn to - the touch does not block the way
          // ahead. Keep walking and direction as they are
          return;
        }

        locomotiveItem.state.vels.walking = newWalking ?? originXyz;

        const directionScale =
          (
            turnStrategy === "perpendicular-or-reverse" &&
            // face backwards about a third of the time; re-hash the turn roll so
            // the reverse choice doesn't correlate with the turn side:
            hashNumberToNumber0to1(turnRoll) > 0.66
          ) ?
            -1
          : 1;

        locomotiveItem.state.direction = scaleXyz(
          newDirectionUnscaled,
          directionScale,
        );

        locomotiveItem.state.durationOfTouch = 0;
      }
    };

const TurnsOppositeOnTouchMixin = TurnsOnTouchMixin("opposite");
const TurnsPerpendicularOnTouchMixin = TurnsOnTouchMixin("perpendicular");
const TurnsPerpendicularOrReverseOnTouchMixin = TurnsOnTouchMixin(
  "perpendicular-or-reverse",
);
const TurnsClockwiseOnTouchMixin = TurnsOnTouchMixin("clockwise");
const TurnsAnticlockwiseOnTouchMixin = TurnsOnTouchMixin("anticlockwise");

const StopsOnTouchMixin = <B extends LocomotiveBehaviourClass>(Base: B) =>
  class StopsOnTouch extends Base {
    protected override touchedWhileLocomoting<
      RoomId extends string,
      RoomItemId extends string,
    >(
      locomotiveItem: LocomotiveItem<RoomId, RoomItemId>,
      { movementVector }: ItemTouchEvent<RoomId, RoomItemId>,
    ): void {
      if (movementVector.z < 0) {
        // don't stop if fell onto the item
        return;
      }

      locomotiveItem.state.vels.walking = originXyz;
    }
  };

/**
 * the mixins that give each locomotion: how the item walks, and how it reacts
 * to moving into something solid (items whose touches are not listed carry on
 * as they were)
 */
export const locomotionMixins: { [L in Locomotion]: LocomotiveMixin } = {
  "patrol-randomly-diagonal": (Base) =>
    TurnsOppositeOnTouchMixin(PatrolsRandomlyDiagonallyMixin(Base)),
  "patrol-randomly-xy8": (Base) =>
    TurnsOppositeOnTouchMixin(PatrolsRandomlyXy8Mixin(Base)),
  "patrol-randomly-xy4": (Base) =>
    TurnsPerpendicularOnTouchMixin(PatrolsRandomlyXy4Mixin(Base)),
  "patrol-randomly-xy4-and-reverse": (Base) =>
    TurnsPerpendicularOrReverseOnTouchMixin(PatrolsRandomlyXy4Mixin(Base)),
  "towards-tripped-on-axis-xy4": (Base) =>
    StopsOnTouchMixin(RushesTowardsPlayerXy4Mixin(Base)),
  "towards-on-shortest-axis-xy4": WalksAlongShortestAxisTowardsPlayerMixin,
  "back-forth": (Base) =>
    TurnsOppositeOnTouchMixin(KeepsWalkingInSameDirectionMixin(Base)),
  forwards: KeepsWalkingInSameDirectionMixin,
  anticlockwise: (Base) =>
    TurnsAnticlockwiseOnTouchMixin(KeepsWalkingInSameDirectionMixin(Base)),
  clockwise: (Base) =>
    TurnsClockwiseOnTouchMixin(KeepsWalkingInSameDirectionMixin(Base)),
  "turn-to-player": TurnsToPlayerMixin,
  "towards-analogue": WalksTowardsAnalogueMixin,
  "towards-analogue-unless-planet-crowns":
    WalksTowardsAnalogueUnlessPlanetCrownsMixin,
};
