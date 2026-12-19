import { itemConfigEnumerableValuesTable } from "../model/json/itemConfigEnumerableValuesTable";
import { getJsonItemTimes } from "../model/times";
import {
  directionsXy4,
  type DirectionXy4,
  type DirectionXyz8,
  oppositeDirection,
  tangentAxis,
} from "../utils/vectors/vectors";
import type {
  EditorJsonItemUnion,
  EditorJsonItemWithChangeableDirection,
} from "./editorTypes";
import { swapItemTimesXyInPlace } from "./swapItemTimesXyInPlace";

/**
 * whether the editor can set the item's config `direction`. Not a door's or a
 * wall's, which face the way the edge of the room they are on does
 */
export const isDirectionalItem = (
  item: EditorJsonItemUnion,
): item is EditorJsonItemWithChangeableDirection =>
  item.type !== "door" && item.type !== "wall" && "direction" in item.config;

/**
 * the directions the editor can set the item's config `direction` to
 */
export const supportedDirectionsForItem = (
  item: EditorJsonItemWithChangeableDirection,
): readonly DirectionXyz8[] => {
  if (item.type === "conveyor") {
    const { direction } = item.config;
    const { x: timesX, y: timesY } = getJsonItemTimes(item);
    const reversedDirection = oppositeDirection(direction);
    return timesX === 1 && timesY === 1 ?
        directionsXy4
        // a longer run can only reverse and stay in the same footprint:
      : directionsXy4.filter(
          (candidate) =>
            candidate === direction || candidate === reversedDirection,
        );
  }
  // every other directional item's directions are listed with its config:
  return itemConfigEnumerableValuesTable[item.type].direction;
};

/**
 * set an item's config `direction`. The menu only offers directions valid for
 * the item, so writing past the per-item direction type is safe.
 */
export const setItemDirectionInPlace = (
  item: EditorJsonItemWithChangeableDirection,
  direction: DirectionXyz8,
): void => {
  if (item.type === "conveyor") {
    //  A conveyor turned onto the other axis transposes its shape in xy
    const conveyorAxisBefore = tangentAxis(item.config.direction);

    item.config.direction = direction as DirectionXy4;
    if (tangentAxis(item.config.direction) !== conveyorAxisBefore) {
      swapItemTimesXyInPlace(item);
    }
  } else {
    item.config.direction = direction;
  }
};
