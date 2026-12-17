import type { SceneryName } from "../../sprites/planets";
import type { Xyz } from "../../utils/vectors/vectors";
import type { itemConfigEnumerableValuesTable } from "./itemConfigEnumerableValuesTable";
import type { ItemConfigMap } from "./ItemConfigMap";

/**
 * every type of item a room json can hold: one per row of
 * `itemConfigEnumerableValues`
 */
export type JsonItemType = keyof typeof itemConfigEnumerableValuesTable;

/** config used in both json and in-play items */
export type JsonItemConfig<
  T extends JsonItemType,
  RoomId extends string,
  RoomItemId extends string = string,
  ScN extends SceneryName = SceneryName,
> = ItemConfigMap<RoomId, RoomItemId, ScN>[T];

export type JsonItem<
  T extends JsonItemType,
  RoomId extends string = string,
  RoomItemId extends string = string,
  ScN extends SceneryName = SceneryName,
> = {
  type: T;
  config: JsonItemConfig<T, RoomId, RoomItemId, ScN>;
  position: Xyz;
};

export type JsonItemUnion<
  RoomId extends string = string,
  RoomItemId extends string = string,
  OfTypes extends JsonItemType = JsonItemType,
> = {
  [IT in OfTypes]: JsonItem<IT, RoomId, RoomItemId, SceneryName>;
}[OfTypes];
