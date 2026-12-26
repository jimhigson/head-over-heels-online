import { expectTypeOf, test } from "vitest";

import type { SwitchItemModificationUnion } from "./SwitchItemModificationUnion";

// readable rules for what a switch, button or timer can change on the items it targets

type RoomId = "kitchen" | "pantry";
type RoomItemId = "charles" | "dalek" | "lever";
type Modification = SwitchItemModificationUnion<RoomId, RoomItemId>;

test("monsters can be disabled for on, and enabled for off", () => {
  expectTypeOf<{
    expectType: "dalek";
    disabled: true;
  }>().toExtend<Modification>();
});

test("monsters' states can disable and enable them", () => {
  expectTypeOf<{
    expectType: "dalek";
    trueState: { disabled: false };
    falseState: { disabled: true };
  }>().toExtend<Modification>();
});

test("monsters' states can't say they were ever enabled - the engine records that", () => {
  const everEnabledDalek: Modification = {
    expectType: "dalek",
    trueState: {
      disabled: false,
      // @ts-expect-error - the engine sets everEnabled when it enables a monster
      everEnabled: true,
    },
  };
  expectTypeOf(everEnabledDalek).toEqualTypeOf<Modification>();
});

test("monsters' states can't schedule their removal", () => {
  const expiringDalek: Modification = {
    expectType: "dalek",
    trueState: {
      // @ts-expect-error - expires is a room time, unknowable in json
      expires: -1,
    },
  };
  expectTypeOf(expiringDalek).toEqualTypeOf<Modification>();
});

test("monsters' states can't make them disappear", () => {
  expectTypeOf<{
    expectType: "dalek";
    trueState: { disappearing: true };
    falseState: { disappearing: false };
  }>().not.toExtend<Modification>();
});

test("monsters with a direction can be turned to face one way for on, the other for off", () => {
  expectTypeOf<{
    expectType: "computerBot";
    direction: "left";
  }>().toExtend<Modification>();
});

test("monsters only face orthogonal directions", () => {
  expectTypeOf<{
    expectType: "computerBot";
    direction: "awayLeft";
  }>().not.toExtend<Modification>();
});

test("monsters' states can turn them to face a named direction", () => {
  expectTypeOf<{
    expectType: "computerBot";
    trueState: { direction: "left" };
    falseState: { direction: "away" };
  }>().toExtend<Modification>();
});

test("monsters' states name the direction they turn to, not its vector", () => {
  expectTypeOf<{
    expectType: "computerBot";
    trueState: { direction: { x: 1; y: 0; z: 0 } };
  }>().not.toExtend<Modification>();
});

test("monsters without a direction can't be turned", () => {
  const turnedDalek: Modification = {
    expectType: "dalek",
    // @ts-expect-error - daleks don't face a direction
    direction: "left",
  };
  expectTypeOf(turnedDalek).toEqualTypeOf<Modification>();
});

test("monsters' states can change their locomotion to another they have", () => {
  expectTypeOf<{
    expectType: "computerBot";
    trueState: { locomotion: "towards-on-shortest-axis-xy4" };
    falseState: { locomotion: "patrol-randomly-xy4-and-reverse" };
  }>().toExtend<Modification>();
});

test("monsters' states can't give them a locomotion they don't have", () => {
  expectTypeOf<{
    expectType: "dalek";
    trueState: { locomotion: "clockwise" };
  }>().not.toExtend<Modification>();
});

test("moving platforms' states can change their locomotion", () => {
  expectTypeOf<{
    expectType: "movingPlatform";
    trueState: { locomotion: "clockwise" };
    falseState: { locomotion: "back-forth" };
  }>().toExtend<Modification>();
});

test("turtles can be sent round one way for on, the other for off", () => {
  expectTypeOf<{
    expectType: "turtle";
    sense: "anticlockwise";
  }>().toExtend<Modification>();
});

test("turtles only go round clockwise or anticlockwise", () => {
  expectTypeOf<{
    expectType: "turtle";
    sense: "back-forth";
  }>().not.toExtend<Modification>();
});

test("only turtles can be sent round", () => {
  const sentRoundComputerBot: Modification = {
    expectType: "computerBot",
    // @ts-expect-error - only turtles have a sense
    sense: "clockwise",
  };
  expectTypeOf(sentRoundComputerBot).toEqualTypeOf<Modification>();
});

test("only items in the room can be targeted", () => {
  expectTypeOf<{
    expectType: "dalek";
    itemIds: ["nowhere"];
  }>().not.toExtend<Modification>();
});

test("moving platforms can be disabled", () => {
  expectTypeOf<{
    expectType: "movingPlatform";
    disabled: false;
  }>().toExtend<Modification>();
});

test("switches can be ganged with other switches, in step or opposite", () => {
  expectTypeOf<
    { expectType: "switch"; gang: false } | { expectType: "switch"; gang: true }
  >().toExtend<Modification>();
});

test("switches can be ganged and enabled at once", () => {
  expectTypeOf<{
    expectType: "switch";
    gang: true;
    disabled: false;
  }>().toExtend<Modification>();
});

test("switches' states can turn them on and off", () => {
  expectTypeOf<{
    expectType: "switch";
    trueState: { isOn: true };
    falseState: { isOn: false };
  }>().toExtend<Modification>();
});

test("switches, buttons and timers can be disabled", () => {
  expectTypeOf<
    | { expectType: "button"; disabled: false }
    | { expectType: "switch"; disabled: true }
    | { expectType: "timer"; trueState: { disabled: true } }
  >().toExtend<Modification>();
});

test("blocks can be made stable for on, and disappearing for off", () => {
  expectTypeOf<{
    expectType: "block";
    disappearing: false;
  }>().toExtend<Modification>();
});

test("blocks can be made disappearing for on, and stable for off", () => {
  expectTypeOf<{
    expectType: "block";
    disappearing: true;
  }>().toExtend<Modification>();
});

test("blocks are made stable by disappearing, not makesStable", () => {
  const madeStable: Modification = {
    expectType: "block",
    // @ts-expect-error - the shorthand is named after the state it sets
    makesStable: true,
  };
  expectTypeOf(madeStable).toEqualTypeOf<Modification>();
});

test("blocks' states can make them disappearing, or stable", () => {
  expectTypeOf<{
    expectType: "block";
    trueState: { disappearing: true };
    falseState: { disappearing: false };
  }>().toExtend<Modification>();
});

test("switches can't change how blocks and barriers disappear", () => {
  expectTypeOf<
    | { expectType: "barrier"; disappearing: { on: "touch" } }
    | { expectType: "barrier"; trueState: { disappearing: { on: "touch" } } }
    | { expectType: "block"; disappearing: { on: "stand" } }
    | { expectType: "block"; trueState: { disappearing: { on: "stand" } } }
  >().not.toExtend<Modification>();
});

test("blocks can't be disabled", () => {
  const disabledBlock: Modification = {
    expectType: "block",
    // @ts-expect-error - blocks have nothing to disable
    disabled: true,
  };
  expectTypeOf(disabledBlock).toEqualTypeOf<Modification>();
});

test("barriers' states can make them solid, or disappearing", () => {
  expectTypeOf<{
    expectType: "barrier";
    trueState: { disappearing: false };
    falseState: { disappearing: true };
  }>().toExtend<Modification>();
});

test("barriers can be made disappearing for on, and solid for off", () => {
  expectTypeOf<{
    expectType: "barrier";
    disappearing: true;
  }>().toExtend<Modification>();
});

test("charles, deadly blocks and lamps can be disabled", () => {
  expectTypeOf<
    | { expectType: "charles"; disabled: true }
    | { expectType: "deadlyBlock"; disabled: false }
    | { expectType: "lamp"; disabled: true }
  >().toExtend<Modification>();
});

test("conveyors can be reversed and disabled", () => {
  expectTypeOf<{
    expectType: "conveyor";
    reverses: true;
    disabled: false;
  }>().toExtend<Modification>();
});

test("conveyors' states can set the direction they run", () => {
  expectTypeOf<{
    expectType: "conveyor";
    trueState: { direction: "left" };
    falseState: { direction: "away" };
  }>().toExtend<Modification>();
});

test("conveyors only run in orthogonal directions", () => {
  expectTypeOf<{
    expectType: "conveyor";
    trueState: { direction: "up" };
  }>().not.toExtend<Modification>();
});

test("conveyors can be made stable", () => {
  expectTypeOf<{
    expectType: "conveyor";
    disappearing: false;
  }>().toExtend<Modification>();
});

test("emitters' maximum can be a number, or none", () => {
  expectTypeOf<{
    expectType: "emitter";
    trueState: { maximum: 3 };
    falseState: { maximum: null };
  }>().toExtend<Modification>();
});

test("emitters' count of what they emitted can be reset", () => {
  expectTypeOf<{
    expectType: "emitter";
    trueState: { quantityEmitted: 0 };
  }>().toExtend<Modification>();
});

test("joysticks can be changed to control other items", () => {
  expectTypeOf<{
    expectType: "joystick";
    trueState: { controls: ["charles"] };
    falseState: { controls: [] };
  }>().toExtend<Modification>();
});

test("lifts' top and bottom can change", () => {
  expectTypeOf<{
    expectType: "lift";
    trueState: { top: 4; bottom: 0 };
    falseState: { top: 2; bottom: 1 };
  }>().toExtend<Modification>();
});

test("lifts' states can send them up or down", () => {
  expectTypeOf<{
    expectType: "lift";
    trueState: { direction: "down" };
    falseState: { direction: "up" };
  }>().toExtend<Modification>();
});

test("lifts only go up or down", () => {
  expectTypeOf<{
    expectType: "lift";
    trueState: { direction: "left" };
  }>().not.toExtend<Modification>();
});

test("mirrors rotate clockwise or anticlockwise", () => {
  expectTypeOf<{
    expectType: "mirror";
    rotates: "anticlockwise";
  }>().toExtend<Modification>();
});

test("mirrors only rotate clockwise or anticlockwise", () => {
  expectTypeOf<{
    expectType: "mirror";
    rotates: "left";
  }>().not.toExtend<Modification>();
});

test("monsters can be turned to face the opposite way every change", () => {
  expectTypeOf<{
    expectType: "computerBot";
    opposite: true;
  }>().toExtend<Modification>();
});

test("teleporters can be disabled", () => {
  expectTypeOf<{
    expectType: "teleporter";
    disabled: true;
  }>().toExtend<Modification>();
});

test("teleporters can be sent to another room, or to the end of the game", () => {
  expectTypeOf<{
    expectType: "teleporter";
    trueState: { toRoom: "kitchen" };
    falseState: { toRoom: "$$final" };
  }>().toExtend<Modification>();
});

test("teleporters can only be sent to rooms of the campaign", () => {
  expectTypeOf<{
    expectType: "teleporter";
    trueState: { toRoom: "cellar" };
  }>().not.toExtend<Modification>();
});

test("items switches don't change can't be targeted", () => {
  expectTypeOf<{
    expectType: "floor";
    disabled: true;
  }>().not.toExtend<Modification>();
});

test("generic room ids widen to any string", () => {
  const widenRoomIds = <
    GenericRoomId extends string,
    GenericItemId extends string,
  >(
    modification: SwitchItemModificationUnion<GenericRoomId, GenericItemId>,
  ): SwitchItemModificationUnion<string, string> => modification;
  expectTypeOf(widenRoomIds).toBeFunction();
});
