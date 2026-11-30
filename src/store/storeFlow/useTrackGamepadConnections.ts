import { useEffect } from "preact/hooks";

import { useAppDispatch } from "../hooks";
import {
  gamepadConnected,
  gamepadDisconnected,
} from "../slices/gamepads/gamepadsSlice";

/**
 * keeps the store's list of connected gamepads in step with the browser's
 */
export const useTrackGamepadConnections = (): void => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // gamepads already revealed before this mounted fire no connect event:
    for (const gamepad of navigator.getGamepads()) {
      if (gamepad !== null) {
        dispatch(gamepadConnected({ index: gamepad.index, id: gamepad.id }));
      }
    }

    const handleGamepadConnected = ({ gamepad }: GamepadEvent) => {
      dispatch(gamepadConnected({ index: gamepad.index, id: gamepad.id }));
    };
    const handleGamepadDisconnected = ({ gamepad }: GamepadEvent) => {
      dispatch(gamepadDisconnected(gamepad.index));
    };

    window.addEventListener("gamepadconnected", handleGamepadConnected);
    window.addEventListener("gamepaddisconnected", handleGamepadDisconnected);

    return () => {
      window.removeEventListener("gamepadconnected", handleGamepadConnected);
      window.removeEventListener(
        "gamepaddisconnected",
        handleGamepadDisconnected,
      );
    };
  }, [dispatch]);
};
