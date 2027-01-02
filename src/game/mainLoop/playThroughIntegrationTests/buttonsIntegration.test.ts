import { beforeEach, expect, test } from "vitest";

import { setUpBasicGame } from "../../../_testUtils/basicRoom";
import { itemState } from "../../../_testUtils/characterState";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import { playGameThrough } from "../../../_testUtils/playGameThrough";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { xyzEqual } from "../../../utils/vectors/vectors";
import { selectCurrentRoomState } from "../../gameState/gameStateSelectors/selectCurrentRoomState";

beforeEach(() => {
  resetStore();
});

test("an item landing on a button can activate it", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        // note - heels starts a little ahead of the block, to make it more likely
        // to fall off if the code is not working right
        position: { x: 0, y: 0, z: 0 },
        config: {
          which: "heels",
        },
      },
      button1: {
        type: "button",
        config: {
          type: "in-room",
          controls: [
            {
              expectType: "block",
              itemIds: ["block"],
              // when pressed, this button will make the block disappear when stood on
              disappearing: true,
            },
          ],
        },
        position: { x: 3, y: 0, z: 0 },
      },
      drum: {
        type: "portableBlock",
        position: { x: 3, y: 0, z: 2 },
        config: {
          style: "drum",
        },
      },
      block: {
        type: "block",
        position: { x: 3, y: 3, z: 0 },
        config: {
          style: "organic",
        },
      },
      // this will fall through and destroy the block once it is not stable
      weight: {
        type: "pushableBlock",
        position: { x: 3, y: 3, z: 1 },
        config: {},
      },
    },
  });

  playGameThrough(gameState, {
    until(gameState) {
      return itemState(gameState, "block") === undefined;
    },
    frameRate: { fps: [20] },
  });
});

test("a button turns a skiHead one way when pressed and another when released", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 0, z: 1 },
        config: {
          which: "heels",
        },
      },
      button: {
        type: "button",
        config: {
          type: "in-room",
          controls: [
            {
              expectType: "skiHead",
              itemIds: ["skiHead"],
              trueState: { direction: "left" },
              falseState: { direction: "away" },
            },
          ],
        },
        position: { x: 0, y: 0, z: 0 },
      },
      skiHead: {
        type: "skiHead",
        config: {
          style: "greenAndPink",
          disabled: true,
          locomotion: "forwards",
          // neither of the directions the button sets:
          direction: "towards",
        },
        position: { x: 5, y: 5, z: 0 },
      },
    },
  });

  // heels lands on the button
  playGameThrough(gameState, {
    until: (gameState) =>
      xyzEqual(
        itemState<"skiHead">(gameState, "skiHead").direction,
        unitVectors.left,
      ),
    failAfter: 2_000,
  });

  // heels walks off the button
  playGameThrough(gameState, {
    setupInitialInput(inputState) {
      inputState.mockDirectionPressed = "away";
    },
    until: (gameState) =>
      xyzEqual(
        itemState<"skiHead">(gameState, "skiHead").direction,
        unitVectors.away,
      ),
    failAfter: 3_000,
  });
});

test("a button can make an item appear when jumped on repeatedly", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        // note - heels starts a little ahead of the block, to make it more likely
        // to fall off if the code is not working right
        position: { x: 0, y: 0, z: 1 },
        config: {
          which: "heels",
        },
      },
      button1: {
        type: "button",
        config: {
          type: "in-room",
          controls: [
            {
              expectType: "emitter",
              trueState: {
                quantityEmitted: 0,
                maximum: 1,
              },
              falseState: {},
              itemIds: ["pickupEmtr"],
            },
          ],
        },
        position: { x: 0, y: 0, z: 0 },
      },
      pickupEmtr: {
        type: "emitter",
        config: {
          emits: {
            type: "ball",
            config: {},
          },
          // without button presses, this creates nothing
          maximum: 0,
          period: 0,
        },
        position: {
          x: 7,
          y: 7,
          z: 10,
        },
      },
    },
  });

  playGameThrough(gameState, {
    setupInitialInput(inputState) {
      inputState.mockDirectionPressed = "towards";
      inputState.mockPressing("jump");
    },
    until: 5_000,
    frameRate: { fps: [20] },
  });

  const { items } = selectCurrentRoomState(gameState)!;
  const balls = Object.values(items).filter((item) => item.type === "ball");
  // 7 happens to be how many heels can create in 5s by jumping on the button - a bit more than
  // one per second
  expect(balls.length).toBe(7);
});
