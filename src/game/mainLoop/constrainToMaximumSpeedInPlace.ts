import type { ItemInPlayType } from "../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import { epsilon } from "../../utils/epsilon";
import {
  lengthXy,
  scaleXyInPlace,
  type Xyz,
} from "../../utils/vectors/vectors";
import {
  maximumSpeedCoefficient,
  moveSpeedPixPerMs,
} from "../physics/mechanicsConstants";

export const constrainToMaximumSpeedInPlace = (
  item: UnionOfAllItemInPlayTypes<string, string>,
  posDelta: Xyz,
  deltaMS: number,
) => {
  // only some types have a speed:
  const normalSpeed = (
    moveSpeedPixPerMs as Partial<Record<ItemInPlayType, number | undefined>>
  )[item.type];
  if (normalSpeed !== undefined) {
    const maxSpeed = normalSpeed * maximumSpeedCoefficient;
    const itemSpeedXy =
      lengthXy(posDelta) /
      // protect against zero deltaMS (maybe if game is paused, although then
      // nothing will be moving very fast anyway 🤷‍♂️)
      Math.max(deltaMS, epsilon);
    if (itemSpeedXy > maxSpeed) {
      // item is going too fast in xy. Change the xy, leave z as-is:
      scaleXyInPlace(posDelta, maxSpeed / itemSpeedXy);
    }
  }
};
