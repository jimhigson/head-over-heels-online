import { expect, test } from "vitest";

import { editorStateWithOneRoomWithNoItems } from "../slice/reducers/__test__/storeStates";
import { type TargetsToolField, targetsToolFields } from "./targetsToolFields";

test("a turtle's shorthands are listed directly above each setting's states for the fields they set", () => {
  expect(
    targetsToolFields(
      "turtle",
      editorStateWithOneRoomWithNoItems.campaignInProgress,
    ),
  ).toEqual<TargetsToolField[]>([
    {
      field: "disabled",
      shorthands: [["disabled", [false, true]]],
      settingValues: [false, true],
    },
    {
      field: "direction",
      shorthands: [
        ["direction", ["away", "towards", "left", "right"]],
        ["opposite", [true]],
      ],
      settingValues: ["away", "towards", "left", "right"],
    },
    {
      field: "locomotion",
      shorthands: [["sense", ["clockwise", "anticlockwise"]]],
      settingValues: ["back-forth", "clockwise", "anticlockwise", "forwards"],
    },
  ]);
});
