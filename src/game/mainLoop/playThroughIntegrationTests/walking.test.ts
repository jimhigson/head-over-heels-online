import { beforeEach, describe, expect, test } from "vitest";

import { setUpBasicGame } from "../../../_testUtils/basicRoom";
import { currentPlayableState } from "../../../_testUtils/characterState";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import { playGameThrough } from "../../../_testUtils/playGameThrough";
import { individualCharacterNames } from "../../../model/modelTypes";
import { unitVectors } from "../../../utils/vectors/unitVectors";

beforeEach(() => {
  resetStore();
});

describe.each(individualCharacterNames)("%s", (which) => {
  test("moves exactly 1px when directional input is applied for a single frame in direction already facing", () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        [which]: {
          type: "player",
          position: { x: 4, y: 4, z: 0 },
          config: {
            which,
          },
        },
      },
    });

    const initialPosition = { ...currentPlayableState(gameState).box };
    const initialDirection = { ...currentPlayableState(gameState).direction };

    let frameCount = 0;

    // check our direction is "towards" initially, so when we walk we are going in
    // the direction we already have:
    expect(initialDirection).toEqual(unitVectors.towards);

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        mockInputStateTracker.mockDirectionPressed = "towards";
      },
      frameCallbacks(gameState, mockInputStateTracker) {
        frameCount++;
        if (frameCount === 2) {
          // after first frame, stop pressing direction
          mockInputStateTracker.mockDirectionPressed = undefined;
        }
      },
      until: 500,
    });

    const finalPosition = currentPlayableState(gameState).box;

    // "towards" direction decreases y
    expect(finalPosition.x).toBe(initialPosition.x);
    expect(finalPosition.y - initialPosition.y).toBe(-1);
    expect(finalPosition.z).toBe(initialPosition.z);
  });

  test("does not move when directional input is perpendicular to the current direction", () => {
    const gameState = setUpBasicGame({
      firstRoomItems: {
        [which]: {
          type: "player",
          position: { x: 4, y: 4, z: 0 },
          config: {
            which,
          },
        },
      },
    });

    const initialPosition = { ...currentPlayableState(gameState).box };
    const initialDirection = { ...currentPlayableState(gameState).direction };

    let frameCount = 0;

    // check our direction is "towards" initially
    expect(initialDirection).toEqual(unitVectors.towards);

    playGameThrough(gameState, {
      setupInitialInput(mockInputStateTracker) {
        // "right" is perpendicular to "towards"
        mockInputStateTracker.mockDirectionPressed = "right";
      },
      frameCallbacks(gameState, mockInputStateTracker) {
        frameCount++;
        if (frameCount === 2) {
          mockInputStateTracker.mockDirectionPressed = undefined;
        }
      },
      until: 500,
    });

    // should not have moved at all - only rotated
    expect(currentPlayableState(gameState).box).toMatchObject(initialPosition);
    expect(currentPlayableState(gameState).direction).toMatchObject(
      unitVectors.right,
    );
  });
});
