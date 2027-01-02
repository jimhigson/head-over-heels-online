import { produce } from "immer";
import { expect, test } from "vitest";

import { numberPlaceholder } from "../../model/json/ConfigFromEnumerableValues";
import type { EditorRoomId } from "../editorTypes";
import {
  editorStateWithOneRoomWithNoItems,
  testRoomId,
} from "../slice/reducers/__test__/storeStates";
import {
  propertiesChangeableByTheTargettingTool,
  type TargetsToolChangeableProperties,
} from "./propertiesChangeableByTheTargettingTool";

const otherRoomId = "otherRoom" as EditorRoomId;

test("switches can disable a dalek, or enable it, by shorthand or for each setting, and set the only locomotion it has", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "dalek",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"dalek">>({
    shorthands: { disabled: [false, true] },
    states: {
      disabled: [false, true],
      locomotion: ["patrol-randomly-diagonal"],
    },
  });
});

test("switches can turn a computer bot to face any orthogonal direction, or the opposite way, and change its locomotion for each setting", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "computerBot",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"computerBot">>({
    shorthands: {
      disabled: [false, true],
      direction: ["away", "towards", "left", "right"],
      opposite: [true],
    },
    states: {
      disabled: [false, true],
      locomotion: [
        "patrol-randomly-xy4-and-reverse",
        "towards-on-shortest-axis-xy4",
      ],
      direction: ["away", "towards", "left", "right"],
    },
  });
});

test("switches can send a turtle round either way, or change its locomotion to any it has for each setting", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "turtle",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"turtle">>({
    shorthands: {
      disabled: [false, true],
      direction: ["away", "towards", "left", "right"],
      opposite: [true],
      sense: ["clockwise", "anticlockwise"],
    },
    states: {
      disabled: [false, true],
      locomotion: ["back-forth", "clockwise", "anticlockwise", "forwards"],
      direction: ["away", "towards", "left", "right"],
    },
  });
});

test("switches can make a block stable, or disappear when stood on, by shorthand or for each setting", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "block",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"block">>({
    shorthands: { disappearing: [false, true] },
    states: { disappearing: [false, true] },
  });
});

test("switches can change a lift's top, bottom and direction for each setting, and disable it", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "lift",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"lift">>({
    shorthands: { disabled: [false, true] },
    states: {
      disabled: [false, true],
      top: [numberPlaceholder],
      bottom: [numberPlaceholder],
      direction: ["up", "down"],
    },
  });
});

test("switches can change an emitter's maximum, which can be none, and its period", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "emitter",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"emitter">>({
    shorthands: { disabled: [false, true] },
    states: {
      disabled: [false, true],
      maximum: [numberPlaceholder, null],
      period: [numberPlaceholder],
    },
  });
});

test("switches can send a teleporter to any room of the campaign", () => {
  const campaign = produce(
    editorStateWithOneRoomWithNoItems.campaignInProgress,
    (draft) => {
      draft.rooms[otherRoomId] = { ...draft.rooms[testRoomId], items: {} };
    },
  );
  expect(
    propertiesChangeableByTheTargettingTool("teleporter", campaign),
  ).toEqual<TargetsToolChangeableProperties<"teleporter">>({
    shorthands: { disabled: [false, true] },
    states: { disabled: [false, true], toRoom: [testRoomId, otherRoomId] },
  });
});

test("switches can rotate a mirror either way", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "mirror",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"mirror">>({
    shorthands: { rotates: ["clockwise", "anticlockwise"] },
    states: {},
  });
});

test("switches can gang a switch with themselves, in step or opposite, flip it, and disable it", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "switch",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"switch">>({
    shorthands: { disabled: [false, true], flip: [true], gang: [true, false] },
    states: { disabled: [false, true] },
  });
});

test("switches change a conveyor's direction only by reversing it", () => {
  expect(
    propertiesChangeableByTheTargettingTool(
      "conveyor",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolChangeableProperties<"conveyor">>({
    shorthands: {
      disabled: [false, true],
      disappearing: [false, true],
      reverses: [false, true],
    },
    states: { disabled: [false, true], disappearing: [false, true] },
  });
});
