import type { ItemInPlayConfig } from "../../../../model/itemInPlay/ItemInPlay";
import type { DoorLegsHalf } from "../../../../sprites/spritesheet/spritesheetData/scenerySpritesheetData";
import { axisProjectsReversed } from "../../../../utils/vectors/resolveCameraRelativeVector";
import {
  alongAxisOfDirectionXy,
  type Xy,
} from "../../../../utils/vectors/vectors";

/**
 * which half of a door's art is drawn for one of the blocks its legs are under,
 * from this camera angle
 */
export const doorLegsHalf = (
  { direction, part }: ItemInPlayConfig<"doorLegs">,
  /**
   * which of the legs' own blocks, counting from their position
   */
  blockIndex: number,
  cameraQuarterAngle: Xy,
): DoorLegsHalf => {
  const isFarBlockOfDoor = part === "far" || blockIndex === 1;
  const isReversed = axisProjectsReversed(
    alongAxisOfDirectionXy(direction),
    cameraQuarterAngle,
  );
  return isFarBlockOfDoor === isReversed ? "near" : "far";
};
