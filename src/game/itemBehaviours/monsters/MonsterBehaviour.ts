import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../../model/json/JsonItem";
import type { MonsterItemType } from "../../../model/json/MonsterItemType";
import type { Aabb } from "../../../utils/vectors/vectors";
import type { ItemTouchEvent } from "../../physics/handleTouch/ItemTouchEvent";
import {
  collisionOrderDeadly,
  tickOrderMonster,
} from "../../physics/mechanicsConstants";
import { shadowSmallRound } from "../../render/shadows/shadowCastTextures";
import type { ItemBehaviourConstructorOptions } from "../ItemBehaviour";
import { LocomotiveBehaviour } from "../locomotion/LocomotiveBehaviour";

/**
 * the behaviour common to all monsters. Subclasses give the behaviour of
 * individual types of monster where it differs
 */
export class MonsterBehaviour extends LocomotiveBehaviour {
  constructor(
    options: Omit<ItemBehaviourConstructorOptions, "collisionOrder"> = {},
  ) {
    super({
      shadowCastTexture: shadowSmallRound,
      ...options,
    });
  }

  override readonly collisionOrder = collisionOrderDeadly;

  override readonly tickOrder = tickOrderMonster;

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, MonsterItemType>,
    aabb: Aabb,
  ): ItemState<MonsterItemType, RoomId, RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      busyLickingDoughnutsOffFace: false,
    };
  }

  // monsters will not walk through light beams (behaviour copied from Spore on ZX Spectrum, remember that? probably not):
  override readonly isBlockedByLightBeam = true;

  /**
   * a monster hit by a doughnut stops to lick it off its face
   */
  readonly isDistractedByDoughnuts: boolean = true;

  override isDeadly<RoomId extends string, RoomItemId extends string>(
    monster: ItemTypeUnion<MonsterItemType, RoomId, RoomItemId>,
  ): monster is ItemTypeUnion<MonsterItemType, RoomId, RoomItemId> {
    // disabled monsters are harmless:
    return !monster.state.disabled;
  }

  override onTouch<RoomId extends string, RoomItemId extends string>(
    monster: ItemTypeUnion<MonsterItemType, RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
    isMover: boolean,
  ): void {
    // the monster walked into the other item, or the other item flew into it:
    const otherItem = isMover ? e.touchedItem : e.movingItem;
    if (this.isDistractedByDoughnuts && otherItem.type === "firedDoughnut") {
      monster.state.busyLickingDoughnutsOffFace = true;
    }
    super.onTouch(monster, e, isMover);
  }

  protected override isHeldStill<
    RoomId extends string,
    RoomItemId extends string,
  >(monster: ItemTypeUnion<MonsterItemType, RoomId, RoomItemId>): boolean {
    return (
      super.isHeldStill(monster) || monster.state.busyLickingDoughnutsOffFace
    );
  }
}
