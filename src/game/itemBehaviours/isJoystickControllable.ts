import type {
  FreeItem,
  UnionOfAllItemInPlayTypes,
} from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { Xy } from "../../utils/vectors/vectors";

/**
 * an item a joystick can control: a free item that faces a direction and
 * counts the joystick pushes on it
 */
export type JoystickControllableItem<
  RoomId extends string,
  RoomItemId extends string,
> = Extract<
  FreeItem<RoomId, RoomItemId>,
  {
    state: {
      facing: Xy;
      joystickVotes: { atRoomTime: number; total: Xy };
    };
  }
>;

export const isJoystickControllable = <
  RoomId extends string,
  RoomItemId extends string,
>(
  item: UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
): item is JoystickControllableItem<RoomId, RoomItemId> =>
  "facing" in item.state && "joystickVotes" in item.state;
