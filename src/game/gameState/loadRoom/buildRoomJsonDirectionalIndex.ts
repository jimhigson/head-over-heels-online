import type { JsonItem, JsonItemUnion } from "../../../model/json/JsonItem";
import type { DirectionXy4 } from "../../../utils/vectors/vectors";

type WallLocationMap<RoomId extends string, RoomItemId extends string> = Record<
  string,
  Partial<Record<DirectionXy4, JsonItem<"wall", RoomId, RoomItemId>>>
>;

const addWallToLocationMap = <RoomId extends string, RoomItemId extends string>(
  jsonItem: JsonItem<"wall", RoomId, RoomItemId>,
  locationMap: WallLocationMap<RoomId, RoomItemId>,
) => {
  const coordStr = `${jsonItem.position.x},${jsonItem.position.y}`;
  let directions = locationMap[coordStr];
  if (directions === undefined) {
    directions = {};
    locationMap[coordStr] = directions;
  }
  directions[jsonItem.config.direction] = jsonItem;
};

export type RoomDirectionalIndex<
  RoomId extends string,
  RoomItemId extends string,
> = {
  walls: WallLocationMap<RoomId, RoomItemId>;
  doors: JsonItem<"door", RoomId, RoomItemId>[];
  floors: JsonItem<"floor", RoomId, RoomItemId>[];
};

export const emptyRoomJsonDirectionalIndex: RoomDirectionalIndex<
  string,
  string
> = {
  walls: {},
  doors: [],
  floors: [],
};

export const buildRoomJsonDirectionalIndex = <
  RoomId extends string,
  RoomItemId extends string,
>(
  items: Iterable<JsonItemUnion<RoomId, RoomItemId>>,
): RoomDirectionalIndex<RoomId, RoomItemId> => {
  const walls: WallLocationMap<RoomId, RoomItemId> = {};
  const doors: JsonItem<"door", RoomId, RoomItemId>[] = [];
  const floors: JsonItem<"floor", RoomId, RoomItemId>[] = [];

  for (const jsonItem of items) {
    switch (jsonItem.type) {
      case "wall":
        addWallToLocationMap(jsonItem, walls);
        break;

      case "door":
        doors.push(jsonItem);
        break;

      case "floor":
        floors.push(jsonItem);
        break;
    }
  }

  return { walls, doors, floors };
};
