import { expectTypeOf, test } from "vitest";

import type { NumberPlaceholder } from "../../model/json/ConfigFromEnumerableValues";
import type { DirectionXy4 } from "../../utils/vectors/vectors";
import type { EditorCampaign, EditorRoomId } from "../editorTypes";
import { propertiesChangeableByTheTargettingTool } from "./propertiesChangeableByTheTargettingTool";

declare const campaign: EditorCampaign;

test("a lift's shorthand disables it, and its states disable it and set its heights and direction", () => {
  const { shorthands, states } = propertiesChangeableByTheTargettingTool(
    "lift",
    campaign,
  );
  expectTypeOf(shorthands.disabled).toEqualTypeOf<readonly [false, true]>();
  expectTypeOf(states).toEqualTypeOf<{
    readonly disabled: readonly boolean[];
    readonly top: readonly NumberPlaceholder[];
    readonly bottom: readonly NumberPlaceholder[];
    readonly direction: readonly ("down" | "up")[];
  }>();
});

test("a block's shorthand and its states both set its disappearing", () => {
  const { shorthands, states } = propertiesChangeableByTheTargettingTool(
    "block",
    campaign,
  );
  expectTypeOf(shorthands).toEqualTypeOf<{
    readonly disappearing: readonly [false, true];
  }>();
  expectTypeOf(states).toEqualTypeOf<{
    readonly disappearing: readonly boolean[];
  }>();
});

test("a teleporter's states send it to a room of the campaign", () => {
  const { states } = propertiesChangeableByTheTargettingTool(
    "teleporter",
    campaign,
  );
  expectTypeOf(states.toRoom).toEqualTypeOf<readonly EditorRoomId[]>();
});

test("a computer bot's shorthands disable it and turn it", () => {
  const { shorthands } = propertiesChangeableByTheTargettingTool(
    "computerBot",
    campaign,
  );
  expectTypeOf<
    (typeof shorthands.direction)[number]
  >().toEqualTypeOf<DirectionXy4>();
});

test("a computer bot's states can turn it to any of 4 directions", () => {
  const { states } = propertiesChangeableByTheTargettingTool(
    "computerBot",
    campaign,
  );
  expectTypeOf<
    (typeof states.direction)[number]
  >().toEqualTypeOf<DirectionXy4>();
});

test("a conveyor's direction isn't set by its states, since its config lists no directions", () => {
  const { states } = propertiesChangeableByTheTargettingTool(
    "conveyor",
    campaign,
  );
  expectTypeOf(states).not.toHaveProperty("direction");
});

test("springs can't be changed by switches", () => {
  expectTypeOf<"spring">().not.toExtend<
    Parameters<typeof propertiesChangeableByTheTargettingTool>[0]
  >();
});
