import { beforeEach, expect, test } from "vitest";

import { setUpBasicGame } from "../../../_testUtils/basicRoom";
import { itemState } from "../../../_testUtils/characterState";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import { playGameThrough } from "../../../_testUtils/playGameThrough";

beforeEach(() => {
  resetStore();
});

test("timer toggles a movingPlatform's disabled state on its period", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 2, z: 0 },
        config: { which: "heels" },
      },
      timer: {
        type: "timer",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 500,
          initiallyOn: true,
          controls: [
            {
              expectType: "movingPlatform",
              disabled: false,
              itemIds: ["platform"],
            },
          ],
        },
      },
      platform: {
        type: "movingPlatform",
        position: { x: 4, y: 4, z: 0 },
        config: {
          movement: "back-forth",
          disabled: true,
          startDirection: "towards",
        },
      },
    },
  });

  expect(itemState<"movingPlatform">(gameState, "platform").disabled).toBe(
    true,
  );

  // first fire at ~500ms applies "right" (disabled: true) — no visible change
  // second fire at ~1000ms applies "left" (disabled: false)
  playGameThrough(gameState, {
    until(gameState) {
      return gameState.gameTime > 1_100;
    },
  });

  expect(itemState<"movingPlatform">(gameState, "platform").disabled).toBe(
    false,
  );

  // third fire at ~1500ms applies "right" (disabled: true)
  playGameThrough(gameState, {
    until(gameState) {
      return gameState.gameTime > 1_600;
    },
  });

  expect(itemState<"movingPlatform">(gameState, "platform").disabled).toBe(
    true,
  );
});

test("timer respects delay before first fire", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 2, z: 0 },
        config: { which: "heels" },
      },
      timer: {
        type: "timer",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 200,
          delay: 1_000,
          initiallyOn: true,
          controls: [
            {
              expectType: "movingPlatform",
              disabled: false,
              itemIds: ["platform"],
            },
          ],
        },
      },
      platform: {
        type: "movingPlatform",
        position: { x: 4, y: 4, z: 0 },
        config: {
          movement: "back-forth",
          disabled: true,
          startDirection: "towards",
        },
      },
    },
  });

  // delay=1000, period=200, lastFired=0: first fire at ~1000 applies "right" (disabled: true)
  playGameThrough(gameState, {
    until(gameState) {
      return gameState.gameTime > 1_100;
    },
  });

  expect(itemState<"movingPlatform">(gameState, "platform").disabled).toBe(
    true,
  );

  // second fire at ~1200 applies "left" (disabled: false)
  playGameThrough(gameState, {
    until(gameState) {
      return gameState.gameTime > 1_300;
    },
  });

  expect(itemState<"movingPlatform">(gameState, "platform").disabled).toBe(
    false,
  );
});

test("timer can be disabled by a switch", () => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 2, z: 0 },
        config: { which: "heels" },
      },
      sw: {
        type: "switch",
        position: { x: 2, y: 2, z: 0 },
        config: {
          initiallyOn: true,
          type: "in-room",
          controls: [
            {
              expectType: "timer",
              disabled: false,
              itemIds: ["timer"],
            },
          ],
        },
      },
      timer: {
        type: "timer",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 200,
          initiallyOn: true,
          controls: [
            {
              expectType: "movingPlatform",
              disabled: false,
              itemIds: ["platform"],
            },
          ],
        },
      },
      platform: {
        type: "movingPlatform",
        position: { x: 4, y: 4, z: 0 },
        config: {
          movement: "back-forth",
          disabled: true,
          startDirection: "towards",
        },
      },
    },
  });

  // period=200: first fire at ~200 applies "right" (disables), second at ~400 applies "left" (enables)
  playGameThrough(gameState, {
    until(gameState) {
      return gameState.gameTime > 500;
    },
  });

  expect(itemState<"timer">(gameState, "timer").disabled).toBe(false);
  expect(itemState<"movingPlatform">(gameState, "platform").disabled).toBe(
    false,
  );

  // walk heels into the switch to toggle it — this should disable the timer
  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockDirectionPressed = "left";
    },
    until() {
      return itemState<"timer">(gameState, "timer").disabled;
    },
  });

  expect(itemState<"timer">(gameState, "timer").disabled).toBe(true);

  const platformDisabledAfterSwitch = itemState<"movingPlatform">(
    gameState,
    "platform",
  ).disabled;

  // run for another second — timer is disabled so platform state should not change
  playGameThrough(gameState, {
    until(gameState) {
      return gameState.gameTime > 3_000;
    },
  });

  expect(itemState<"movingPlatform">(gameState, "platform").disabled).toBe(
    platformDisabledAfterSwitch,
  );
});
