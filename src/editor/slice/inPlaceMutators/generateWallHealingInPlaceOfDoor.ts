import { rotatingSceneryWallTiles } from "../../../model/inPlaceMutators/rotatingSceneryWallTiles";
import { doorWidth, isDoorInColumn } from "../../../model/json/doorStacking";
import type { WallJsonConfig } from "../../../model/json/WallJsonConfig";
import type { SceneryName } from "../../../sprites/planets";
import { addXyz, doorAlongAxis } from "../../../utils/vectors/vectors";
import type { EditorJsonItem, EditorRoomItemId } from "../../editorTypes";
import { nextItemIdForItemTool } from "./addItemInPlace";

/**
 * the wall to put in place of a door, except where the room's other doors are
 * in the same wall
 */
export function* generateWallHealingInPlaceOfDoor(
  item: EditorJsonItem<"door">,
  /**
   * the doors that stay in the room
   */
  otherDoors: readonly EditorJsonItem<"door">[],
  planet: SceneryName,
  existingIds: Iterable<EditorRoomItemId>,
): Generator<[EditorRoomItemId, EditorJsonItem<"wall">]> {
  const {
    config: { direction },
  } = item;
  const alongAxis = doorAlongAxis(direction);

  const positionsToHeal = Array.from({ length: doorWidth }, (_, alongWall) =>
    addXyz(item.position, { [alongAxis]: alongWall, z: -item.position.z }),
  ).filter(
    (position) =>
      !otherDoors.some((door) => isDoorInColumn(door, position, direction)),
  );
  if (positionsToHeal.length === 0) {
    return;
  }
  const [position] = positionsToHeal;

  const replacementWall: EditorJsonItem<"wall"> = {
    type: "wall" as const,
    config: {
      direction,
      tiles: rotatingSceneryWallTiles(
        planet,
        positionsToHeal.length,
        position[alongAxis],
      ),
    } satisfies WallJsonConfig,
    position,
  } satisfies EditorJsonItem<"wall">;

  // replace the door with the equivalent wall, and then consolidate to
  // join the new wall with adjacent walls:
  const nextWallId = nextItemIdForItemTool(existingIds, replacementWall, false);

  yield [nextWallId, replacementWall];
}
