import type { Constructor } from "type-fest";

import type { ExportedSoundId } from "../../_generated/sfxdex/soundIds";
import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { ItemState } from "../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { Campaign } from "../../model/modelTypes";
import type { PlanetsLiberated } from "../../store/slices/gameInPlay/gameInPlaySlice";
import { store } from "../../store/store";
import { emptyArray } from "../../utils/empty";
import { pick } from "../../utils/pick";
import type { Aabb } from "../../utils/vectors/vectors";
import { entryTuneSoundsForRoom } from "./entryTuneSoundsForRoom";
import type { ItemBehaviour } from "./ItemBehaviour";

type TeleporterType = "portableTeleporter" | "teleporter";

type TeleporterItem<
  RoomId extends string,
  RoomItemId extends string,
> = ItemTypeUnion<TeleporterType, RoomId, RoomItemId>;

type ItemBehaviourClass = Constructor<ItemBehaviour>;

/**
 * what all teleporters do, whether fixed in place or portable
 */
export const TeleporterMixin = <B extends ItemBehaviourClass>(Base: B) =>
  class Teleporter extends Base {
    override initialState<RoomId extends string, RoomItemId extends string>(
      jsonItem: JsonItemUnion<RoomId, RoomItemId, TeleporterType>,
      aabb: Aabb,
    ): ItemState<"portableTeleporter" | "teleporter", RoomId, RoomItemId> {
      return {
        ...super.initialState(jsonItem, aabb),
        // config copied into state, so switches can change it at run-time:
        ...pick(
          jsonItem.config,
          "disabledUntilPlanetLiberated",
          "toItemId",
          "toRoom",
        ),
        disabled: jsonItem.config.disabled ?? false,
      };
    }

    override isJumpOffable<RoomId extends string, RoomItemId extends string>(
      teleporter: TeleporterItem<RoomId, RoomItemId>,
    ): boolean {
      // can't jump from an active teleporter (jump input teleports)
      return this.isDisabled(
        teleporter,
        store.getState().gameInPlay.gameInPlay.planetsLiberated,
      );
    }

    override isDisabled<RoomId extends string, RoomItemId extends string>(
      {
        config: { disabledUntilPlanetLiberated },
        state: { disabled },
      }: TeleporterItem<RoomId, RoomItemId>,
      planetsLiberated: PlanetsLiberated,
    ): boolean {
      return (
        disabled ||
        (disabledUntilPlanetLiberated !== undefined &&
          !planetsLiberated[disabledUntilPlanetLiberated])
      );
    }

    /** preload the room entry tune of the room the teleporter leads to */
    override soundsToPreload<RoomId extends string, RoomItemId extends string>(
      teleporter: TeleporterItem<RoomId, RoomItemId>,
      campaign: Campaign<RoomId>,
    ): readonly ExportedSoundId[] {
      const {
        state: { toRoom },
      } = teleporter;
      // no toRoom means teleporting within the same room
      return toRoom === undefined ? emptyArray : (
          entryTuneSoundsForRoom(toRoom, campaign)
        );
    }
  };
