import { createPortal } from "preact/compat";
import { useEffect, useState } from "preact/hooks";

/*
 * DEBUG (temporary): shows raw keyboard and gamepad input over everything,
 * in the browser's own terms, to diagnose controllers on real devices
 */

const maxHistoryLines = 12;

const describeGamepadsRaw = (): string[] =>
  navigator
    .getGamepads()
    .filter((gamepad) => gamepad !== null)
    .map((gamepad) => {
      const pressedButtons = gamepad.buttons
        .entries()
        .filter(([, button]) => button.pressed || button.value > 0)
        .map(
          ([buttonNumber, button]) =>
            `b${buttonNumber}${button.pressed ? "" : "(unpressed)"}=${button.value.toFixed(2)}`,
        )
        .toArray()
        .join(" ");
      const axes = gamepad.axes
        .entries()
        .map(
          ([axisNumber, axisValue]) => `a${axisNumber}=${axisValue.toFixed(2)}`,
        )
        .toArray()
        .join(" ");
      return `pad[${gamepad.index}] "${gamepad.id}" mapping="${gamepad.mapping}" buttons=${gamepad.buttons.length} | ${pressedButtons || "-"} | ${axes}`;
    });

const timestamp = () => (performance.now() / 1_000).toFixed(2);

export const RawInputOverlay = () => {
  const [keysDown, setKeysDown] = useState<string[]>([]);
  const [gamepadLines, setGamepadLines] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    const pushHistory = (line: string) => {
      setHistory((previous) =>
        [`${timestamp()} ${line}`, ...previous].slice(0, maxHistoryLines),
      );
    };

    const downKeys = new Map<string, string>();
    const handleKeyDown = (e: KeyboardEvent) => {
      const description = `key="${e.key}" code="${e.code}" keyCode=${e.keyCode}`;
      if (!e.repeat) {
        pushHistory(`keydown ${description}`);
      }
      downKeys.set(e.code, description);
      setKeysDown([...downKeys.values()]);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      pushHistory(`keyup key="${e.key}" code="${e.code}"`);
      downKeys.delete(e.code);
      setKeysDown([...downKeys.values()]);
    };
    const handleGamepadConnected = (e: GamepadEvent) => {
      pushHistory(
        `gamepadconnected [${e.gamepad.index}] "${e.gamepad.id}" mapping="${e.gamepad.mapping}"`,
      );
    };
    const handleGamepadDisconnected = (e: GamepadEvent) => {
      pushHistory(`gamepaddisconnected [${e.gamepad.index}] "${e.gamepad.id}"`);
    };

    // also mirrors the key-assignment debug logging, since the console can't be seen on phones
    const originalConsoleLog = console.log;
    console.log = (...args: unknown[]) => {
      originalConsoleLog(...args);
      const [first] = args;
      if (typeof first === "string" && first.startsWith("[key-assign]")) {
        pushHistory(args.map(String).join(" "));
      }
    };

    let lastPressedSignature = "";
    let lastLinesSignature = "";
    let frame = 0;
    const pollGamepads = () => {
      const lines = describeGamepadsRaw();
      const linesSignature = lines.join("\n");
      if (linesSignature !== lastLinesSignature) {
        setGamepadLines(lines);
        lastLinesSignature = linesSignature;
      }
      const pressedSignature = navigator
        .getGamepads()
        .filter((gamepad) => gamepad !== null)
        .map(
          (gamepad) =>
            `[${gamepad.index}]` +
            gamepad.buttons
              .entries()
              .filter(([, button]) => button.pressed)
              .map(([buttonNumber]) => `b${buttonNumber}`)
              .toArray()
              .join(","),
        )
        .join(" ");
      if (pressedSignature !== lastPressedSignature) {
        pushHistory(`pad pressed: ${pressedSignature || "-"}`);
        lastPressedSignature = pressedSignature;
      }
      frame = requestAnimationFrame(pollGamepads);
    };
    frame = requestAnimationFrame(pollGamepads);

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("keyup", handleKeyUp, { capture: true });
    window.addEventListener("gamepadconnected", handleGamepadConnected);
    window.addEventListener("gamepaddisconnected", handleGamepadDisconnected);

    return () => {
      cancelAnimationFrame(frame);
      console.log = originalConsoleLog;
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("keyup", handleKeyUp, { capture: true });
      window.removeEventListener("gamepadconnected", handleGamepadConnected);
      window.removeEventListener(
        "gamepaddisconnected",
        handleGamepadDisconnected,
      );
    };
  }, []);

  return createPortal(
    <pre
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 2_147_483_647,
        pointerEvents: "none",
        margin: 0,
        padding: "2px 4px",
        maxWidth: "100vw",
        whiteSpace: "pre-wrap",
        wordBreak: "break-all",
        font: "10px/1.2 monospace",
        color: "#0f0",
        background: "rgba(0, 0, 0, 0.75)",
      }}
    >
      {[
        `keys down: ${keysDown.join(" ; ") || "-"}`,
        ...(gamepadLines.length > 0 ? gamepadLines : ["no gamepads visible"]),
        "--- history (newest first) ---",
        ...history,
      ].join("\n")}
    </pre>,
    document.body,
  );
};
