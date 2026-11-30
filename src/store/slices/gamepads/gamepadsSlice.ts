import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/**
 * a gamepad the browser has revealed to the page
 */
export type ConnectedGamepad = {
  /**
   * the gamepad's slot in `navigator.getGamepads()`
   */
  index: number;
  /**
   * the browser's description of the device
   */
  id: string;
};

export type GamepadsState = {
  /**
   * gamepads currently connected. Browsers only reveal a gamepad once one of
   * its buttons or axes is used, so this can lag behind it being plugged in
   */
  connectedGamepads: ConnectedGamepad[];
};

const initialGamepadsState: GamepadsState = {
  connectedGamepads: [],
};

/**
 * live (never persisted) state of the gamepads connected to this device
 */
export const gamepadsSlice = createSlice({
  name: "gamepads",
  initialState: initialGamepadsState,
  reducers: {
    gamepadConnected(state, { payload }: PayloadAction<ConnectedGamepad>) {
      if (
        !state.connectedGamepads.some(
          (connectedGamepad) => connectedGamepad.index === payload.index,
        )
      ) {
        state.connectedGamepads.push(payload);
      }
    },
    gamepadDisconnected(
      state,
      { payload: disconnectedIndex }: PayloadAction<number>,
    ) {
      state.connectedGamepads = state.connectedGamepads.filter(
        (connectedGamepad) => connectedGamepad.index !== disconnectedIndex,
      );
    },
  },
  selectors: {
    selectIsGamepadConnected: (state) => state.connectedGamepads.length > 0,
  },
});

export const { gamepadConnected, gamepadDisconnected } = gamepadsSlice.actions;
export const { selectIsGamepadConnected } = gamepadsSlice.selectors;
