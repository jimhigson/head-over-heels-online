import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type GamepadsState = {
  /**
   * the `navigator.getGamepads()` slots of the gamepads currently connected.
   * Browsers only reveal a gamepad once one of its buttons or axes is used, so
   * this can lag behind it being plugged in
   */
  connectedGamepadIndexes: number[];
};

const initialGamepadsState: GamepadsState = {
  connectedGamepadIndexes: [],
};

/**
 * live state of the gamepads connected to this device
 */
export const gamepadsSlice = createSlice({
  name: "gamepads",
  initialState: initialGamepadsState,
  reducers: {
    gamepadConnected(
      state,
      { payload: connectedIndex }: PayloadAction<number>,
    ) {
      // the same gamepad can be reported connected more than once:
      if (!state.connectedGamepadIndexes.includes(connectedIndex)) {
        state.connectedGamepadIndexes.push(connectedIndex);
      }
    },
    gamepadDisconnected(
      state,
      { payload: disconnectedIndex }: PayloadAction<number>,
    ) {
      state.connectedGamepadIndexes = state.connectedGamepadIndexes.filter(
        (connectedIndex) => connectedIndex !== disconnectedIndex,
      );
    },
  },
  selectors: {
    selectIsGamepadConnected: (state) =>
      state.connectedGamepadIndexes.length > 0,
  },
});

export const { gamepadConnected, gamepadDisconnected } = gamepadsSlice.actions;
export const { selectIsGamepadConnected } = gamepadsSlice.selectors;
