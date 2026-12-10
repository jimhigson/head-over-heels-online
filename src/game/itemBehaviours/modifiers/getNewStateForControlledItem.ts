import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { LocomotiveItemType } from "../../../model/json/itemConfigEnumerableValues";
import type {
  DirectionalLocomotiveItemType,
  SwitchItemModificationUnion,
} from "../../../model/json/SwitchConfig";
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

  // the disabled shorthand is the on setting's value, the off setting has its opposite:
  if ("disabled" in modification) {
    const disabled = isOn === modification.disabled;
    if (
      !disabled &&
      // only locomotive items have everEnabled; it is undefined for others,
      // and we only need to set it to true if is already false:
      (
        controlledItem.state as Partial<
          ItemState<LocomotiveItemType, RoomId, RoomItemId>
        >
      ).everEnabled === false
    ) {
      return { disabled, everEnabled: true } satisfies Partial<
        ItemState<LocomotiveItemType, RoomId, RoomItemId>
      >;
    }
    return { disabled };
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

  if ("facing" in modification && modification.facing !== undefined) {
    const directionVector = unitVectors[modification.facing];
    const facing = isOn ? directionVector : scaleXyz(directionVector, -1);
    return { facing } satisfies Partial<
      ItemState<DirectionalLocomotiveItemType, RoomId, RoomItemId>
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

  if (
    // the only types whose true/false states can set direction:
    modification.expectType === "conveyor" ||
    modification.expectType === "lift"
  ) {
    // the json patch names the direction; the in-play state holds a unit
    // vector:
    const { direction, ...rest } = modification[`${isOn}State`] ?? {};
    return (
      direction === undefined ? rest : (
        { ...rest, direction: unitVectors[direction] }
      )) satisfies Partial<ItemState<"conveyor" | "lift", RoomId, RoomItemId>>;
  }

  return modification[`${isOn}State`] ?? emptyObject;
};
