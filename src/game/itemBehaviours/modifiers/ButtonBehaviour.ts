import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import type { ItemInPlayType } from "../../../model/itemInPlay/ItemInPlay";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../../model/json/JsonItem";
import type { RoomState } from "../../../model/RoomState";
import { nextSpritesheetName } from "../../../store/slices/userSettings/userSettingsSlice";
import { store } from "../../../store/store";
import { objectEmpty } from "../../../utils/objectEmpty";
import type { Aabb } from "../../../utils/vectors/vectors";
import type { GameState } from "../../gameState/GameState";
import type { MechanicResult } from "../../physics/MechanicResult";
import {
  buttonStayPressedAfterReleasePeriod,
  collisionOrderToggledOnTouch,
} from "../../physics/mechanicsConstants";
import { DisabledMixin } from "../DisabledMixin";
import { ItemBehaviour } from "../ItemBehaviour";
import { ControllerMixin } from "./ControllerMixin";

const pressedMechanicResult: MechanicResult<"button", string, string> = {
  movementType: "steady",
  stateDelta: {
    pressed: true,
  },
};
const releasedMechanicResult: MechanicResult<"button", string, string> = {
  movementType: "steady",
  stateDelta: {
    pressed: false,
  },
};

export class ButtonBehaviour extends DisabledMixin(
  ControllerMixin(ItemBehaviour),
) {
  override readonly collisionOrder = collisionOrderToggledOnTouch;

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "button">,
    aabb: Aabb,
  ): ItemState<"button", RoomId, RoomItemId> {
    return { ...super.initialState(jsonItem, aabb), pressed: false };
  }

  /**
   * pressed while stood on, released a while after it is stood off. Disabled
   * buttons stay as they are
   */
  override mechanicResults<RoomId extends string, RoomItemId extends string>(
    button: ItemTypeUnion<"button", RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
    _deltaMS: number,
    into: Array<MechanicResult<ItemInPlayType, RoomId, RoomItemId>>,
  ): void {
    const {
      state: { stoodOnUntilRoomTime, stoodOnBy, pressed, disabled },
      config,
    } = button;

    if (disabled) {
      return;
    }

    const deactivateTime =
      stoodOnUntilRoomTime + buttonStayPressedAfterReleasePeriod;
    const { roomTime } = room;
    const isStoodOn = !objectEmpty(stoodOnBy);

    // check is we just stepped over deactivate time:
    const release = !isStoodOn && roomTime > deactivateTime && pressed;
    if (release) {
      if (config.type !== "in-store") {
        this.switchControlledItems(button, config.controls, false, room);
      }
      into.push(
        releasedMechanicResult as MechanicResult<"button", RoomId, RoomItemId>,
      );
      return;
    }

    if (!pressed && isStoodOn) {
      if (config.type === "in-store") {
        const storeActions = { nextSpritesheetName } as const;
        const actionCreator = storeActions[config.action];
        // actionCreator could be undefined if the button is from an old save with a different
        // name for the actions, or an action that was retired - in this case, it doing nothing
        // is preferable to crashing
        if (actionCreator !== undefined) {
          store.dispatch(actionCreator());
        }
      } else {
        this.switchControlledItems(button, config.controls, true, room);
      }
      into.push(
        pressedMechanicResult as MechanicResult<"button", RoomId, RoomItemId>,
      );
    }
  }
}
