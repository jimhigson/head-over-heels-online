import { expect, test } from "vitest";

import type { TargetsToolTargetJsonItem } from "./isTargetsToolTargetJsonItem";
import type { TargetOptions } from "./targetOptionsInControls";
import { targetOptionsWithSideState } from "./targetOptionsWithSideState";

test("setting a turtle's locomotion for on to one its sense can't give takes the sense out, and off keeps the locomotion the sense gave it", () => {
  const turtle: TargetsToolTargetJsonItem = {
    type: "turtle",
    config: { locomotion: "clockwise", direction: "right" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsWithSideState(turtle, { sense: "clockwise" }, "trueState", {
      locomotion: "back-forth",
    }),
  ).toEqual<TargetOptions>({
    trueState: { locomotion: "back-forth" },
    falseState: { locomotion: "anticlockwise" },
  });
});

test("setting a block's disappearing for off to what its shorthand gives keeps the shorthand", () => {
  const block: TargetsToolTargetJsonItem = {
    type: "block",
    config: { style: "organic" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsWithSideState(block, { disappearing: true }, "falseState", {
      disappearing: false,
    }),
  ).toEqual<TargetOptions>({ disappearing: true });
});

test("leaving a lift's disabled unchanged for on takes its disabled shorthand out, and off keeps the disabled the shorthand gave it", () => {
  const lift: TargetsToolTargetJsonItem = {
    type: "lift",
    config: { top: 3, bottom: 0, direction: "up" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsWithSideState(
      lift,
      { disabled: true, trueState: { top: 2 } },
      "trueState",
      { disabled: undefined },
    ),
  ).toEqual<TargetOptions>({
    trueState: { top: 2 },
    falseState: { disabled: false },
  });
});

test("a lift's heights for a setting, which no shorthand gives, are set alongside its disabled shorthand", () => {
  const lift: TargetsToolTargetJsonItem = {
    type: "lift",
    config: { top: 3, bottom: 0, direction: "up" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsWithSideState(lift, { disabled: true }, "falseState", {
      top: 5,
    }),
  ).toEqual<TargetOptions>({ disabled: true, falseState: { top: 5 } });
});

test("leaving the last field of a setting's state unchanged takes the state out", () => {
  const lift: TargetsToolTargetJsonItem = {
    type: "lift",
    config: { top: 3, bottom: 0, direction: "up" },
    position: { x: 0, y: 0, z: 0 },
  };
  expect(
    targetOptionsWithSideState(
      lift,
      { trueState: { top: 5 }, falseState: { top: 1 } },
      "trueState",
      { top: undefined },
    ),
  ).toEqual<TargetOptions>({ falseState: { top: 1 } });
});
