import { expect, test } from "vitest";

import type { TargetsToolTargetJsonItem } from "./isTargetsToolTargetJsonItem";
import { targetOptionsSettingValue } from "./targetOptionsSettingValue";

test("a turtle's locomotion for off is the other way round from its sense", () => {
  const turtle: TargetsToolTargetJsonItem = {
    type: "turtle",
    config: { locomotion: "clockwise", direction: "right" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsSettingValue(
      turtle,
      { sense: "clockwise" },
      "falseState",
      "locomotion",
    ),
  ).toBe("anticlockwise");
});

test("a conveyor reversed for on goes the opposite way to its config", () => {
  const conveyor: TargetsToolTargetJsonItem = {
    type: "conveyor",
    config: { direction: "left" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsSettingValue(
      conveyor,
      { reverses: true },
      "trueState",
      "direction",
    ),
  ).toBe("right");
});

test("a computer bot turned to face the opposite way gives no one direction for a setting, so shows its state's", () => {
  const computerBot: TargetsToolTargetJsonItem = {
    type: "computerBot",
    config: { locomotion: "towards-on-shortest-axis-xy4", direction: "left" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsSettingValue(
      computerBot,
      { opposite: true },
      "trueState",
      "direction",
    ),
  ).toBeUndefined();
});

test("a lift's heights, which no shorthand gives, are its setting's state's", () => {
  const lift: TargetsToolTargetJsonItem = {
    type: "lift",
    config: { top: 3, bottom: 0, direction: "up" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsSettingValue(
      lift,
      { disabled: true, falseState: { top: 5 } },
      "falseState",
      "top",
    ),
  ).toBe(5);
});
