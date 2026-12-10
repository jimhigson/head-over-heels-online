import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { SwitchItemModificationUnion } from "../../../model/json/SwitchConfig";
import { flippedMirrorOrientation } from "../../../model/MirrorOrientation";
import { emptyObject } from "../../../utils/empty";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { scaleXyz } from "../../../utils/vectors/vectors";

export const getNewStateForControlledItem = <
  RoomId extends string,
  RoomItemId extends string,
>(
  modification: SwitchItemModificationUnion<RoomId, RoomItemId>,
  /**
   * whether the controller is turning on
   */
  isOn: boolean,
  controlledItem: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  roomTime: number,
) => {
  // controlling other switches has a shorthand syntax:
  if (modification.expectType === "switch" && "flip" in modification) {
    // don't flip it - it will flip itself when we descend to it in the recursion
    return {};
  }

  if (
    (modification.expectType === "switch" ||
      modification.expectType === "button" ||
      modification.expectType === "timer") &&
    "disables" in modification
  ) {
    const { disables } = modification;
    return (
      isOn === disables ?
        { disabled: true }
      : { disabled: false }) satisfies Partial<
      ItemState<"button" | "switch" | "timer", RoomId, RoomItemId>
    >;
  }

  if (modification.expectType === "mirror") {
    // mirrors have two orientations, so every change turns them to the other:
    return controlledItem.type === "mirror" ?
        ({
          orientation: flippedMirrorOrientation(
            controlledItem.state.orientation,
          ),
          flipDirection: modification.rotates,
          flippedAtRoomTime: roomTime,
        } satisfies Partial<ItemState<"mirror", RoomId, RoomItemId>>)
      : emptyObject;
  }

  if (modification.expectType === "block" && "makesStable" in modification) {
    const { makesStable } = modification;
    return (
      isOn === makesStable ?
        {
          // do not disappear =
          // makesStable = true and switch on,
          // or makesStable = false and switch off
          disappearing: null,
        }
      : {
          disappearing: {
            on: "stand",
          },
        }) satisfies Partial<ItemState<"block", RoomId, RoomItemId>>;
  }

  if (
    (modification.expectType === "monster" ||
      modification.expectType === "movingPlatform") &&
    "activates" in modification
  ) {
    const { activates } = modification;
    return (
      isOn === activates ?
        {
          activated: true,
          everActivated: true,
        }
      : {
          activated: false,
        }) satisfies Partial<ItemState<"monster", RoomId, RoomItemId>>;
  }

  if (
    modification.expectType === "monster" &&
    "switchedDirection" in modification &&
    modification.switchedDirection !== undefined
  ) {
    const { switchedDirection } = modification;
    const directionVector = unitVectors[switchedDirection];
    const facing = isOn ? directionVector : scaleXyz(directionVector, -1);
    return { facing } satisfies Partial<
      ItemState<"monster", RoomId, RoomItemId>
    >;
  }

  if (modification.expectType === "conveyor" && "activates" in modification) {
    const { activates } = modification;
    return (
      isOn === activates ?
        { disabled: false }
      : { disabled: true }) satisfies Partial<
      ItemState<"conveyor", RoomId, RoomItemId>
    >;
  }

  if (
    modification.expectType === "conveyor" &&
    "reverses" in modification &&
    controlledItem.type === "conveyor"
  ) {
    const { reverses } = modification;
    const configDirection = controlledItem.config.direction;
    return (
      isOn === reverses ?
        { direction: scaleXyz(configDirection, -1) }
      : { direction: configDirection }) satisfies Partial<
      ItemState<"conveyor", RoomId, RoomItemId>
    >;
  }

  if (modification.expectType === "conveyor") {
    // the json patch names the direction; the in-play state holds a unit
    // vector:
    const { direction, ...rest } = modification[`${isOn}State`] ?? {};
    return (
      direction === undefined ? rest : (
        { ...rest, direction: unitVectors[direction] }
      )) satisfies Partial<ItemState<"conveyor", RoomId, RoomItemId>>;
  }

  if (modification.expectType === "deadlyBlock" && "disables" in modification) {
    const { disables } = modification;
    return (
      isOn === disables ?
        { disabled: true }
      : { disabled: false }) satisfies Partial<
      ItemState<"deadlyBlock", RoomId, RoomItemId>
    >;
  }

  if (modification.expectType === "charles" && "activates" in modification) {
    const { activates } = modification;
    return (
      isOn === activates ?
        {
          activated: true,
        }
      : {
          activated: false,
        }) satisfies Partial<ItemState<"charles", RoomId, RoomItemId>>;
  }

  if (modification.expectType === "lamp" && "activates" in modification) {
    const { activates } = modification;
    return (
      isOn === activates ?
        {
          activated: true,
        }
      : {
          activated: false,
        }) satisfies Partial<ItemState<"lamp", RoomId, RoomItemId>>;
  }

  return modification[`${isOn}State`] ?? emptyObject;
};
