import type { ItemInPlay } from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../../model/json/JsonItem";
import type { RoomState } from "../../../model/RoomState";
import { toggleUserSetting } from "../../../store/slices/userSettings/userSettingsSlice";
import { store } from "../../../store/store";
import { neverTime } from "../../../utils/neverTime";
import type { Aabb } from "../../../utils/vectors/vectors";
import type { ItemTouchEvent } from "../../physics/handleTouch/ItemTouchEvent";
import {
  collisionOrderToggledOnTouch,
  switchMinTimeBetweenToggleMs,
} from "../../physics/mechanicsConstants";
import { shadowSmallBlock } from "../../render/shadows/shadowCastTextures";
import { DisabledStateMixin } from "../DisabledStateMixin";
import { ItemBehaviour } from "../ItemBehaviour";
import { applyControlsList } from "./applyControlsList";

export class SwitchBehaviour extends DisabledStateMixin(ItemBehaviour) {
  constructor() {
    super({
      snagsHelpfulMovement: true,
      shadowCastTexture: shadowSmallBlock,
    });
  }

  override readonly collisionOrder = collisionOrderToggledOnTouch;

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "switch">,
    aabb: Aabb,
  ): ItemState<"switch", RoomId, RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      isOn: jsonItem.config.initiallyOn,
      lastToggledAtRoomTime: neverTime,
    };
  }

  override onTouch<RoomId extends string, RoomItemId extends string>(
    switchItem: ItemInPlay<"switch", RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
    isMover: boolean,
  ): void {
    if (isMover) {
      super.onTouch(switchItem, e, isMover);
      return;
    }
    const { room } = e;
    const lastToggledAt: number =
      switchItem.state.lastToggledAtRoomTime ?? neverTime;

    const { roomTime } = room;

    switchItem.state.lastToggledAtRoomTime = roomTime;

    if (lastToggledAt + switchMinTimeBetweenToggleMs > roomTime) {
      // switch was already being pressed so skip it:
      return;
    }

    if (switchItem.state.disabled) {
      return;
    }

    this.#toggle(switchItem, room);
  }

  /**
   * switches switched by other controllers switch their own targets in turn
   */
  override onModified<RoomId extends string, RoomItemId extends string>(
    switchItem: ItemInPlay<"switch", RoomId, RoomItemId>,
    previousState: ItemState<"switch", RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
  ): void {
    if (switchItem.state.isOn !== previousState.isOn) {
      this.#switched(switchItem, room, visited);
    }
  }

  #toggle<RoomId extends string, RoomItemId extends string>(
    switchItem: ItemInPlay<"switch", RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
  ): void {
    switchItem.state.isOn = !switchItem.state.isOn;
    this.#switched(switchItem, room);
  }

  /**
   * the switch's setting has just changed, so it switches what it controls
   */
  #switched<RoomId extends string, RoomItemId extends string>(
    switchItem: ItemInPlay<"switch", RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    /**
     * chain of causation - a list of the switches that switched to switch
     * this one. needed to avoid infinite loops
     */
    visited?: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
  ): void {
    const { config } = switchItem;

    if (config.type === "in-store") {
      store.dispatch(toggleUserSetting({ path: config.path }));
      return;
    }

    // loop over the top-level of the switch's modification list:
    applyControlsList(
      config.controls,
      switchItem.state.isOn,
      switchItem,
      room,
      visited,
    );
  }
}
