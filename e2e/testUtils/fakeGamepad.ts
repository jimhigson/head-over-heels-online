import type { Page } from "@playwright/test";

/**
 * Pretend a gamepad has been plugged in and used (browsers only reveal one
 * once it is): `navigator.getGamepads()` reports it in slot 0, and a
 * `gamepadconnected` event fires on the window. Playwright has no gamepad
 * emulation, so this fakes the browser's api inside the page. Its buttons are
 * all up and its sticks centred, so it drives nothing
 */
export const connectFakeGamepad = (page: Page) =>
  page.evaluate(() => {
    const fakeGamepad = {
      index: 0,
      id: "e2e fake gamepad",
      connected: true,
      mapping: "standard",
      timestamp: performance.now(),
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({
        pressed: false,
        touched: false,
        value: 0,
      })),
    };
    Object.defineProperty(navigator, "getGamepads", {
      configurable: true,
      value: () => [fakeGamepad, null, null, null],
    });
    // a GamepadEvent can only carry a real Gamepad, which a page can't make,
    // so this is a plain event with the gamepad attached:
    const connectedEvent = new Event("gamepadconnected");
    Object.defineProperty(connectedEvent, "gamepad", { value: fakeGamepad });
    window.dispatchEvent(connectedEvent);
  });

/**
 * Unplug the gamepad {@link connectFakeGamepad} plugged in
 */
export const disconnectFakeGamepad = (page: Page) =>
  page.evaluate(() => {
    Object.defineProperty(navigator, "getGamepads", {
      configurable: true,
      value: () => [null, null, null, null],
    });
    const disconnectedEvent = new Event("gamepaddisconnected");
    Object.defineProperty(disconnectedEvent, "gamepad", {
      value: { index: 0, id: "e2e fake gamepad", connected: false },
    });
    window.dispatchEvent(disconnectedEvent);
  });
