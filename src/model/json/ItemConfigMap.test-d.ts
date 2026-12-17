import { expectTypeOf, test } from "vitest";

import type { ExportedSoundId } from "../../_generated/sfxdex/soundIds";
import type { PlanetName } from "../../sprites/planets";
import type { DirectionXy4, DirectionXy8 } from "../../utils/vectors/vectors";
import type { CharacterName, IndividualCharacterName } from "../modelTypes";
import type { JsonItemConfig } from "./JsonItem";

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

test("teleporters can only be enabled or disabled", () => {
  expectTypeOf<
    JsonItemConfig<"teleporter", RoomId>["disabled"]
  >().toEqualTypeOf<boolean | undefined>();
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

test("moving platforms can wake when stood on", () => {
  expectTypeOf<
    JsonItemConfig<"movingPlatform", RoomId>["wakesOn"]
  >().toEqualTypeOf<"stand" | undefined>();
});

test("cybermen can wake when the player is near, optionally with a radius", () => {
  expectTypeOf<JsonItemConfig<"cyberman", RoomId>["wakesOn"]>().toEqualTypeOf<
    "player-near" | { type: "player-near"; radius?: number } | undefined
  >();
});

test("cybermen can only be enabled or disabled", () => {
  expectTypeOf<JsonItemConfig<"cyberman", RoomId>["disabled"]>().toEqualTypeOf<
    boolean | undefined
  >();
});

test("daleks, elephants, monkeys and ski heads can only be enabled or disabled", () => {
  expectTypeOf<
    JsonItemConfig<
      "dalek" | "elephant" | "monkey" | "skiHead",
      RoomId
    >["disabled"]
  >().toEqualTypeOf<boolean | undefined>();
});

test("items with no enable/disable concept have no disabled", () => {
  expectTypeOf<JsonItemConfig<"block", RoomId>>().not.toHaveProperty(
    "disabled",
  );
});

test("scenery players can start facing any of 8 directions", () => {
  expectTypeOf<
    JsonItemConfig<"sceneryPlayer", RoomId>["direction"]
  >().toEqualTypeOf<DirectionXy8>();
});

test("moving platforms can start in any of 4 directions", () => {
  expectTypeOf<
    JsonItemConfig<"movingPlatform", RoomId>["direction"]
  >().toEqualTypeOf<DirectionXy4>();
});

test("lifts can start going up or down", () => {
  expectTypeOf<JsonItemConfig<"lift", RoomId>["direction"]>().toEqualTypeOf<
    "down" | "up"
  >();
});

test("computerBots, elephantHeads, monkeys, skiHeads, turtles and cybermen can start facing any of 4 directions", () => {
  expectTypeOf<
    JsonItemConfig<
      | "computerBot"
      | "cyberman"
      | "elephantHead"
      | "monkey"
      | "skiHead"
      | "turtle",
      RoomId
    >["direction"]
  >().toEqualTypeOf<DirectionXy4>();
});

test("other monsters have no start direction", () => {
  expectTypeOf<
    JsonItemConfig<
      | "bubbleRobot"
      | "dalek"
      | "elephant"
      | "emperor"
      | "emperorsGuardian"
      | "helicopterBug"
      | "homingBot",
      RoomId
    >
  >().not.toHaveProperty("direction");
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
    JsonItemConfig<"bubbleRobot", RoomId>["locomotion"]
  >().toEqualTypeOf<"patrol-randomly-xy8">();
});

test("computerBots patrol randomly 4 ways and reverse, or come towards on the shortest axis", () => {
  expectTypeOf<
    JsonItemConfig<"computerBot", RoomId>["locomotion"]
  >().toEqualTypeOf<
    "patrol-randomly-xy4-and-reverse" | "towards-on-shortest-axis-xy4"
  >();
});

test("daleks patrol randomly diagonally", () => {
  expectTypeOf<
    JsonItemConfig<"dalek", RoomId>["locomotion"]
  >().toEqualTypeOf<"patrol-randomly-diagonal">();
});

test("elephants patrol randomly 4 ways", () => {
  expectTypeOf<
    JsonItemConfig<"elephant", RoomId>["locomotion"]
  >().toEqualTypeOf<"patrol-randomly-xy4">();
});

test("elephantHeads turn to the player", () => {
  expectTypeOf<
    JsonItemConfig<"elephantHead", RoomId>["locomotion"]
  >().toEqualTypeOf<"turn-to-player">();
});

test("emperors come towards, optionally within a radius", () => {
  expectTypeOf<JsonItemConfig<"emperor", RoomId>["locomotion"]>().toEqualTypeOf<
    | "towards-analogue"
    | { type: "towards-analogue"; walkTowardsRadius?: number }
  >();
});

test("emperorsGuardians come towards unless the player has the planet crowns, optionally within a radius", () => {
  expectTypeOf<
    JsonItemConfig<"emperorsGuardian", RoomId>["locomotion"]
  >().toEqualTypeOf<
    | "towards-analogue-unless-planet-crowns"
    | {
        type: "towards-analogue-unless-planet-crowns";
        walkTowardsRadius?: number;
      }
  >();
});

test("helicopterBugs come towards, optionally within a radius, or patrol randomly 8 ways", () => {
  expectTypeOf<
    JsonItemConfig<"helicopterBug", RoomId>["locomotion"]
  >().toEqualTypeOf<
    | "patrol-randomly-xy8"
    | "towards-analogue"
    | { type: "towards-analogue"; walkTowardsRadius?: number }
  >();
});

test("homingBots come towards once tripped on an axis", () => {
  expectTypeOf<
    JsonItemConfig<"homingBot", RoomId>["locomotion"]
  >().toEqualTypeOf<"towards-tripped-on-axis-xy4">();
});

test("monkeys patrol randomly 4 ways, or come towards on the shortest axis", () => {
  expectTypeOf<JsonItemConfig<"monkey", RoomId>["locomotion"]>().toEqualTypeOf<
    "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4"
  >();
});

test("skiHeads go back and forth, clockwise or forwards", () => {
  expectTypeOf<JsonItemConfig<"skiHead", RoomId>["locomotion"]>().toEqualTypeOf<
    "back-forth" | "clockwise" | "forwards"
  >();
});

test("turtles go back and forth, clockwise, anticlockwise or forwards", () => {
  expectTypeOf<JsonItemConfig<"turtle", RoomId>["locomotion"]>().toEqualTypeOf<
    "anticlockwise" | "back-forth" | "clockwise" | "forwards"
  >();
});

test("cybermen come towards on the shortest axis", () => {
  expectTypeOf<
    JsonItemConfig<"cyberman", RoomId>["locomotion"]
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

test("doors lead one of four ways", () => {
  expectTypeOf<
    JsonItemConfig<"door", RoomId>["direction"]
  >().toEqualTypeOf<DirectionXy4>();
});

test("walls face one of four ways", () => {
  expectTypeOf<
    JsonItemConfig<"wall", RoomId>["direction"]
  >().toEqualTypeOf<DirectionXy4>();
});

test("teleporters can wait for any planet to be liberated, or none", () => {
  expectTypeOf<
    JsonItemConfig<"teleporter", RoomId>["disabledUntilPlanetLiberated"]
  >().toEqualTypeOf<PlanetName | undefined>();
});

test("barriers run along x or y", () => {
  expectTypeOf<JsonItemConfig<"barrier", RoomId>["axis"]>().toEqualTypeOf<
    "x" | "y"
  >();
});

test("moveableDeadlies are dead fish", () => {
  expectTypeOf<
    JsonItemConfig<"moveableDeadly", RoomId>["style"]
  >().toEqualTypeOf<"deadFish">();
});

test("slidingDeadlies are spiky balls", () => {
  expectTypeOf<
    JsonItemConfig<"slidingDeadly", RoomId>["style"]
  >().toEqualTypeOf<"spikyBall">();
});

test("slidingDeadlies start on frame 1 or 2", () => {
  expectTypeOf<
    JsonItemConfig<"slidingDeadly", RoomId>["startingPhase"]
  >().toEqualTypeOf<1 | 2>();
});

test("slidingBlocks are books or pucks", () => {
  expectTypeOf<JsonItemConfig<"slidingBlock", RoomId>["style"]>().toEqualTypeOf<
    "book" | "puck"
  >();
});

test("bubbles are white", () => {
  expectTypeOf<
    JsonItemConfig<"bubbles", RoomId>["style"]
  >().toEqualTypeOf<"white">();
});

test("players are head or heels", () => {
  expectTypeOf<
    JsonItemConfig<"player", RoomId>["which"]
  >().toEqualTypeOf<IndividualCharacterName>();
});

test("sceneryPlayers can also be head over heels", () => {
  expectTypeOf<
    JsonItemConfig<"sceneryPlayer", RoomId>["which"]
  >().toEqualTypeOf<CharacterName>();
});

test("sceneryCrowns are a planet's", () => {
  expectTypeOf<
    JsonItemConfig<"sceneryCrown", RoomId>["planet"]
  >().toEqualTypeOf<PlanetName>();
});

test("floatingText can sway, or not", () => {
  expectTypeOf<JsonItemConfig<"floatingText", RoomId>["sway"]>().toEqualTypeOf<
    boolean | undefined
  >();
});

test("emitters can emit only while the player is inside, or not", () => {
  expectTypeOf<
    JsonItemConfig<"emitter", RoomId>["whenPlayerInside"]
  >().toEqualTypeOf<boolean | undefined>();
});

test("emitters play any sound, no sound, or the default", () => {
  expectTypeOf<JsonItemConfig<"emitter", RoomId>["sound"]>().toEqualTypeOf<
    ExportedSoundId | null | undefined
  >();
});

test("firedDoughnuts travel in one of eight directions", () => {
  expectTypeOf<
    JsonItemConfig<"firedDoughnut", RoomId>["direction"]
  >().toEqualTypeOf<DirectionXy8>();
});

test("switches must say whether they start on", () => {
  expectTypeOf<
    JsonItemConfig<"switch", RoomId>["initiallyOn"]
  >().toEqualTypeOf<boolean>();
});

test("timers must say whether they start on", () => {
  expectTypeOf<
    JsonItemConfig<"timer", RoomId>["initiallyOn"]
  >().toEqualTypeOf<boolean>();
});

test("doors name the door they lead to as toItemId, as teleporters do", () => {
  expectTypeOf<JsonItemConfig<"door", RoomId>["toItemId"]>().toEqualTypeOf<
    string | undefined
  >();
});
