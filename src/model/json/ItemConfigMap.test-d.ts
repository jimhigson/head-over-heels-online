import { expectTypeOf, test } from "vitest";

import type { JsonItemConfig } from "./JsonItem";
import type { MonsterJsonConfig } from "./MonsterJsonConfig";

// readable rules for the config types that are derived from run-time consts

type RoomId = "kitchen";

test("deadlyBlocks can only be enabled or disabled", () => {
  expectTypeOf<
    JsonItemConfig<"deadlyBlock", RoomId>["disabled"]
  >().toEqualTypeOf<boolean | undefined>();
});

test("conveyors can only be enabled or disabled", () => {
  expectTypeOf<JsonItemConfig<"conveyor", RoomId>["disabled"]>().toEqualTypeOf<
    boolean | undefined
  >();
});

test("charles can only be enabled or disabled", () => {
  expectTypeOf<JsonItemConfig<"charles", RoomId>["disabled"]>().toEqualTypeOf<
    boolean | undefined
  >();
});

test("lamps can only be enabled or disabled", () => {
  expectTypeOf<JsonItemConfig<"lamp", RoomId>["disabled"]>().toEqualTypeOf<
    boolean | undefined
  >();
});

test("switches can only be enabled or disabled", () => {
  expectTypeOf<JsonItemConfig<"switch", RoomId>["disabled"]>().toEqualTypeOf<
    boolean | undefined
  >();
});

test("buttons can only be enabled or disabled", () => {
  expectTypeOf<JsonItemConfig<"button", RoomId>["disabled"]>().toEqualTypeOf<
    boolean | undefined
  >();
});

test("timers can only be enabled or disabled", () => {
  expectTypeOf<JsonItemConfig<"timer", RoomId>["disabled"]>().toEqualTypeOf<
    boolean | undefined
  >();
});

test("moving platforms can also be disabled until stood on", () => {
  expectTypeOf<
    JsonItemConfig<"movingPlatform", RoomId>["disabled"]
  >().toEqualTypeOf<"until-stand" | boolean | undefined>();
});

test("cybermen can also be disabled until the player is near, optionally with a radius", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "cyberman" }>["disabled"]
  >().toEqualTypeOf<
    | "until-player-near"
    | { type: "until-player-near"; wakeIfNearRadius: number }
    | boolean
    | undefined
  >();
});

test("monsters other than cybermen can only be enabled or disabled", () => {
  expectTypeOf<
    Exclude<MonsterJsonConfig, { which: "cyberman" }>["disabled"]
  >().toEqualTypeOf<boolean | undefined>();
});

test("items with no enable/disable concept have no disabled", () => {
  expectTypeOf<JsonItemConfig<"block", RoomId>>().not.toHaveProperty(
    "disabled",
  );
});
