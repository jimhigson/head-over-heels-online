import type { UnknownRecord } from "type-fest";

import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { SwitchItemModificationUnion } from "../../../model/json/SwitchConfig";
import { flippedMirrorOrientation } from "../../../model/MirrorOrientation";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { scaleXyz } from "../../../utils/vectors/vectors";

/**
 * the state a `modifies` entry gives one of its targets for a setting: the
 * entry's state for that setting, with every shorthand it gives applied on top
 */
export const getNewStateForControlledItem = <
  RoomId extends string,
  RoomItemId extends string,
>(
  modifiesItem: SwitchItemModificationUnion<RoomId, RoomItemId>,
  /**
   * whether the controller is turning on
   */
  isOn: boolean,
  controlledItem: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  roomTime: number,
): UnknownRecord => {
  const newState: UnknownRecord = {};

  switch (modifiesItem.expectType) {
    case "monster":
    case "movingPlatform": {
      Object.assign(newState, modifiesItem[`${isOn}State`]);
      if (modifiesItem.activates !== undefined) {
        Object.assign(
          newState,
          (modifiesItem.activates === isOn ?
            { activated: true, everActivated: true }
          : { activated: false }) satisfies Partial<
            ItemState<"monster" | "movingPlatform", RoomId, RoomItemId>
          >,
        );
      }
      if (
        modifiesItem.expectType === "monster" &&
        modifiesItem.switchedDirection !== undefined
      ) {
        const directionVector = unitVectors[modifiesItem.switchedDirection];
        Object.assign(newState, {
          facing: isOn ? directionVector : scaleXyz(directionVector, -1),
        } satisfies Partial<ItemState<"monster", RoomId, RoomItemId>>);
      }
      break;
    }

    case "switch":
    case "button":
    case "timer":
    case "deadlyBlock":
    case "teleporter": {
      // a flipped switch is left alone here - it flips itself when the
      // modifying descends to it
      Object.assign(newState, modifiesItem[`${isOn}State`]);
      if (modifiesItem.disables !== undefined) {
        Object.assign(newState, {
          disabled: modifiesItem.disables === isOn,
        } satisfies Partial<
          ItemState<
            "button" | "deadlyBlock" | "switch" | "teleporter" | "timer",
            RoomId,
            RoomItemId
          >
        >);
      }
      break;
    }

    case "block": {
      Object.assign(newState, modifiesItem[`${isOn}State`]);
      if (modifiesItem.makesStable !== undefined) {
        Object.assign(newState, {
          // stable (not disappearing) in the setting makesStable names:
          disappearing:
            modifiesItem.makesStable === isOn ? null : { on: "stand" },
        } satisfies Partial<ItemState<"block", RoomId, RoomItemId>>);
      }
      break;
    }

    case "charles":
    case "lamp": {
      Object.assign(newState, modifiesItem[`${isOn}State`]);
      if (modifiesItem.activates !== undefined) {
        Object.assign(newState, {
          activated: modifiesItem.activates === isOn,
        } satisfies Partial<ItemState<"charles" | "lamp", RoomId, RoomItemId>>);
      }
      break;
    }

    case "conveyor": {
      // the json patch names the direction; the in-play state holds a unit
      // vector:
      const { direction, ...rest } = modifiesItem[`${isOn}State`] ?? {};
      Object.assign(newState, rest);
      if (direction !== undefined) {
        Object.assign(newState, {
          direction: unitVectors[direction],
        } satisfies Partial<ItemState<"conveyor", RoomId, RoomItemId>>);
      }
      if (modifiesItem.activates !== undefined) {
        Object.assign(newState, {
          disabled: modifiesItem.activates !== isOn,
        } satisfies Partial<ItemState<"conveyor", RoomId, RoomItemId>>);
      }
      if (
        modifiesItem.reverses !== undefined &&
        controlledItem.type === "conveyor"
      ) {
        const configDirection = controlledItem.config.direction;
        Object.assign(newState, {
          direction:
            modifiesItem.reverses === isOn ?
              scaleXyz(configDirection, -1)
            : configDirection,
        } satisfies Partial<ItemState<"conveyor", RoomId, RoomItemId>>);
      }
      break;
    }

    case "mirror": {
      // mirrors have two orientations, so every change turns them to the other:
      if (controlledItem.type === "mirror") {
        Object.assign(newState, {
          orientation: flippedMirrorOrientation(
            controlledItem.state.orientation,
          ),
          flipDirection: modifiesItem.rotates,
          flippedAtRoomTime: roomTime,
        } satisfies Partial<ItemState<"mirror", RoomId, RoomItemId>>);
      }
      break;
    }

    case "emitter":
    case "joystick":
    case "lift":
      Object.assign(newState, modifiesItem[`${isOn}State`]);
      break;

    default:
      modifiesItem satisfies never;
  }

  return newState;
};
