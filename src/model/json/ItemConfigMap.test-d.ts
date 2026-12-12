import { expectTypeOf, test } from "vitest";

import type { DirectionXy4, DirectionXy8 } from "../../utils/vectors/vectors";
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

test("scenery players can start facing any of 8 directions", () => {
  expectTypeOf<
    JsonItemConfig<"sceneryPlayer", RoomId>["startDirection"]
  >().toEqualTypeOf<DirectionXy8>();
});

test("moving platforms can start in any of 4 directions", () => {
  expectTypeOf<
    JsonItemConfig<"movingPlatform", RoomId>["startDirection"]
  >().toEqualTypeOf<DirectionXy4>();
});

test("lifts can start going up or down", () => {
  expectTypeOf<
    JsonItemConfig<"lift", RoomId>["startDirection"]
  >().toEqualTypeOf<"down" | "up" | undefined>();
});

test("computerBots, elephantHeads, monkeys, skiHeads, turtles and cybermen can start facing any of 4 directions", () => {
  expectTypeOf<
    Extract<
      MonsterJsonConfig,
      {
        which:
          | "computerBot"
          | "cyberman"
          | "elephantHead"
          | "monkey"
          | "skiHead"
          | "turtle";
      }
    >["startDirection"]
  >().toEqualTypeOf<DirectionXy4>();
});

test("other monsters have no start direction", () => {
  expectTypeOf<
    Extract<
      MonsterJsonConfig,
      {
        which:
          | "bubbleRobot"
          | "dalek"
          | "elephant"
          | "emperor"
          | "emperorsGuardian"
          | "helicopterBug"
          | "homingBot";
      }
    >
  >().not.toHaveProperty("startDirection");
});

test("barriers can disappear on touch", () => {
  expectTypeOf<
    JsonItemConfig<"barrier", RoomId>["disappearing"]
  >().toEqualTypeOf<{ on: "touch" } | undefined>();
});

test("blocks can disappear on stand", () => {
  expectTypeOf<JsonItemConfig<"block", RoomId>["disappearing"]>().toEqualTypeOf<
    { on: "stand" } | undefined
  >();
});

test("conveyors can disappear on stand", () => {
  expectTypeOf<
    JsonItemConfig<"conveyor", RoomId>["disappearing"]
  >().toEqualTypeOf<{ on: "stand" } | undefined>();
});

test("bubbleRobots patrol randomly 8 ways", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "bubbleRobot" }>["movement"]
  >().toEqualTypeOf<"patrol-randomly-xy8">();
});

test("computerBots patrol randomly 4 ways and reverse, or come towards on the shortest axis", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "computerBot" }>["movement"]
  >().toEqualTypeOf<
    "patrol-randomly-xy4-and-reverse" | "towards-on-shortest-axis-xy4"
  >();
});

test("daleks patrol randomly diagonally", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "dalek" }>["movement"]
  >().toEqualTypeOf<"patrol-randomly-diagonal">();
});

test("elephants patrol randomly 4 ways", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "elephant" }>["movement"]
  >().toEqualTypeOf<"patrol-randomly-xy4">();
});

test("elephantHeads turn to the player", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "elephantHead" }>["movement"]
  >().toEqualTypeOf<"turn-to-player">();
});

test("emperors come towards, optionally within a radius", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "emperor" }>["movement"]
  >().toEqualTypeOf<
    "towards-analogue" | { type: "towards-analogue"; walkTowardsRadius: number }
  >();
});

test("emperorsGuardians come towards unless the player has the planet crowns, optionally within a radius", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "emperorsGuardian" }>["movement"]
  >().toEqualTypeOf<
    | "towards-analogue-unless-planet-crowns"
    | {
        type: "towards-analogue-unless-planet-crowns";
        walkTowardsRadius: number;
      }
  >();
});

test("helicopterBugs come towards, optionally within a radius, or patrol randomly 8 ways", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "helicopterBug" }>["movement"]
  >().toEqualTypeOf<
    | "patrol-randomly-xy8"
    | "towards-analogue"
    | { type: "towards-analogue"; walkTowardsRadius: number }
  >();
});

test("homingBots come towards once tripped on an axis", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "homingBot" }>["movement"]
  >().toEqualTypeOf<"towards-tripped-on-axis-xy4">();
});

test("monkeys patrol randomly 4 ways, or come towards on the shortest axis", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "monkey" }>["movement"]
  >().toEqualTypeOf<"patrol-randomly-xy4" | "towards-on-shortest-axis-xy4">();
});

test("skiHeads go back and forth, clockwise or forwards", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "skiHead" }>["movement"]
  >().toEqualTypeOf<"back-forth" | "clockwise" | "forwards">();
});

test("turtles go back and forth, clockwise, anticlockwise or forwards", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "turtle" }>["movement"]
  >().toEqualTypeOf<
    "anticlockwise" | "back-forth" | "clockwise" | "forwards"
  >();
});

test("cybermen come towards on the shortest axis", () => {
  expectTypeOf<
    Extract<MonsterJsonConfig, { which: "cyberman" }>["movement"]
  >().toEqualTypeOf<"towards-on-shortest-axis-xy4">();
});

test("blocks are organic, artificial, books or towers", () => {
  expectTypeOf<JsonItemConfig<"block", RoomId>["style"]>().toEqualTypeOf<
    "artificial" | "book" | "organic" | "tower"
  >();
});

test("deadlyBlocks are volcanos or toasters", () => {
  expectTypeOf<JsonItemConfig<"deadlyBlock", RoomId>["style"]>().toEqualTypeOf<
    "toaster" | "volcano"
  >();
});

test("portableBlocks are cubes, drums or sticks", () => {
  expectTypeOf<
    JsonItemConfig<"portableBlock", RoomId>["style"]
  >().toEqualTypeOf<"cube" | "drum" | "sticks">();
});

test("mirrors run along the awayLeft or awayRight diagonal", () => {
  expectTypeOf<JsonItemConfig<"mirror", RoomId>["orientation"]>().toEqualTypeOf<
    "awayLeft" | "awayRight"
  >();
});
