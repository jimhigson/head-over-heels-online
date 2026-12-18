import type { GameStateWithMockInput } from "./MockInputStateTracker";
import { playGameThrough } from "./playGameThrough";

/**
 * swops head and heels into symbiosis, as headOverHeels, failing if they
 * haven't joined within 100ms
 */
export const goIntoSymbiosis = (gameState: GameStateWithMockInput) => {
  playGameThrough(gameState, {
    setupInitialInput(mockInputStateTracker) {
      mockInputStateTracker.mockPressing("swop");
    },
    tearDownInput(mockInputStateTracker) {
      mockInputStateTracker.mockNotPressing("swop");
    },
    until: (gameState) => gameState.currentCharacterName === "headOverHeels",
    failAfter: 100,
  });
};
