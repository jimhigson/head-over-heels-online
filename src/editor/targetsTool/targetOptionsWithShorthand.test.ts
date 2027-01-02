import { expect, test } from "vitest";

import type { TargetOptions } from "./targetOptionsInControls";
import { targetOptionsWithShorthand } from "./targetOptionsWithShorthand";

test("giving a turtle a sense takes out the locomotion its settings' states gave, leaving their other fields", () => {
  expect(
    targetOptionsWithShorthand(
      "turtle",
      {
        trueState: { locomotion: "back-forth" },
        falseState: { locomotion: "forwards", disabled: true },
      },
      "sense",
      "clockwise",
    ),
  ).toEqual<TargetOptions>({
    sense: "clockwise",
    falseState: { disabled: true },
  });
});

test("turning a computer bot to face a direction takes out its turning to face the opposite way", () => {
  expect(
    targetOptionsWithShorthand(
      "computerBot",
      { opposite: true, disabled: false },
      "direction",
      "left",
    ),
  ).toEqual<TargetOptions>({ direction: "left", disabled: false });
});

test("leaving a shorthand out leaves each setting's state as it was", () => {
  expect(
    targetOptionsWithShorthand(
      "lift",
      { disabled: true, trueState: { top: 2 } },
      "disabled",
      undefined,
    ),
  ).toEqual<TargetOptions>({ trueState: { top: 2 } });
});
