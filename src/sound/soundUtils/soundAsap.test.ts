// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { soundAsap } from "./soundAsap";

beforeEach(() => {
  vi.stubGlobal("fetch", async () => new Response(new ArrayBuffer(8)));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("a sound that isn't loaded is played once it has loaded", async () => {
  const play = vi.fn<(buffer: AudioBuffer) => void>();

  const soundPromise = soundAsap("fanfare", play);
  const playCountBeforeLoaded = play.mock.calls.length;
  expect(playCountBeforeLoaded).toBe(0);

  const buffer = await soundPromise;
  expect(play.mock.calls).toEqual([[buffer]]);
});

test("a loaded sound is played, and given, right away", async () => {
  const buffer = await soundAsap("destroy", () => {});
  const play = vi.fn<(buffer: AudioBuffer) => void>();

  const givenRightAway = soundAsap("destroy", play);

  expect(givenRightAway).toBe(buffer);
  expect(play.mock.calls).toEqual([[buffer]]);
});
