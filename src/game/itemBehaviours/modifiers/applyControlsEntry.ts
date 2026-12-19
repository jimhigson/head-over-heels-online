import type { OverrideProperties, UnknownRecord } from "type-fest";

import { itemBehaviourKey } from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { SwitchItemModificationUnion } from "../../../model/json/SwitchItemModificationUnion";
import { switchModifiesTable } from "../../../model/json/switchModifiesTable";
import type { RoomState } from "../../../model/RoomState";
import { emptyObject } from "../../../utils/empty";
import { entries } from "../../../utils/entries";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { type DirectionXyz8, isXyz } from "../../../utils/vectors/vectors";

/**
 * a shorthand played on a target known to be of the type it is for, with a
 * value it lists
 */
type PlayedShorthand<RoomId extends string, RoomItemId extends string> = {
  field: string;
  nextValue: (
    item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
    controllerIsOn: boolean,
    value: unknown,
    room: RoomState<RoomId, RoomItemId>,
  ) => unknown;
};

/**
 * plays a `controls` entry on one of its targets: the state it gives for the
 * controller's setting, then its shorthands as `switchModifiesTable` describes
 * them, in the table's order. Each part sees the changes of those before it
 */
export const applyControlsEntry = <
  RoomId extends string,
  RoomItemId extends string,
>(
  modification: SwitchItemModificationUnion<RoomId, RoomItemId>,
  /**
   * whether the controller is turning on
   */
  isOn: boolean,
  /**
   * an item of the type the modification expects
   */
  controlledItem: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
): void => {
  const previousState: UnknownRecord = controlledItem.state;
  const state: UnknownRecord = {
    ...previousState,
    switchedAtRoomTime: room.roomTime,
    controllerTurnedOn: isOn,
  };
  // a new state object, so the previous one stays as it was:
  (
    controlledItem as OverrideProperties<
      typeof controlledItem,
      { state: UnknownRecord }
    >
  ).state = state;

  const settingState: UnknownRecord =
    modification[`${isOn}State`] ?? emptyObject;
  for (const [field, settingValue] of entries(settingState)) {
    // json names the directions of the fields the state holds as vectors:
    state[field] =
      isXyz(previousState[field]) ?
        unitVectors[settingValue as DirectionXyz8]
      : settingValue;
  }

  const shorthandValues: UnknownRecord = modification;
  // the row of the modification's type, so its shorthands are for the item:
  const shorthands = switchModifiesTable[modification.expectType]
    .shorthands as Readonly<
    Record<string, PlayedShorthand<RoomId, RoomItemId>>
  >;
  for (const name in shorthands) {
    const shorthandValue = shorthandValues[name];
    if (shorthandValue !== undefined) {
      const { field, nextValue } = shorthands[name];
      state[field] = nextValue(controlledItem, isOn, shorthandValue, room);
    }
  }

  if (previousState.disabled === true && state.disabled === false) {
    // only locomotives record being enabled, which the engine does for them:
    if ("everEnabled" in state) {
      state.everEnabled = true;
    }
    controlledItem[itemBehaviourKey].onEnabled(controlledItem, room);
  }
};
