import type { ItemInPlay } from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../../model/json/JsonItem";
import type { SwitchItemModification } from "../../../model/json/SwitchItemModificationUnion";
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
import { DisabledMixin } from "../DisabledMixin";
import { ItemBehaviour } from "../ItemBehaviour";
import { ControllerMixin } from "./ControllerMixin";

export class SwitchBehaviour extends DisabledMixin(
  ControllerMixin(ItemBehaviour),
) {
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
   * the entry's `gang` is whether this switch is on when its controller is, or
   * the opposite. Its `flip` changes this switch to its other setting. A switch
   * switched by its controller switches its own targets in turn
   */
  override onControlledByOtherItem<
    RoomId extends string,
    RoomItemId extends string,
  >(
    switchItem: ItemInPlay<"switch", RoomId, RoomItemId>,
    modification: SwitchItemModification<"switch", RoomId, RoomItemId>,
    isOn: boolean,
    room: RoomState<RoomId, RoomItemId>,
    visited: Set<UnionOfAllItemInPlayTypes<RoomId, RoomItemId>>,
  ): void {
    const wasOn = switchItem.state.isOn;

    super.onControlledByOtherItem(
      switchItem,
      modification,
      isOn,
      room,
      visited,
    );
    // disabled switches stay as they are:
    if (!switchItem.state.disabled) {
      if (modification.gang !== undefined) {
        switchItem.state.isOn = isOn === modification.gang;
      } else if (modification.flip) {
        switchItem.state.isOn = !wasOn;
      }
    }

    if (switchItem.state.isOn !== wasOn) {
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

    this.switchControlledItems(
      switchItem,
      config.controls,
      switchItem.state.isOn,
      room,
      visited,
    );
  }
}
