import { expect, test } from "vitest";

import {
  cameraAngleBase,
  halfTurn,
  quarterTurnAnticlockwise,
  quarterTurnClockwise,
} from "../utils/vectors/cameraAngleVectors";
import { textureForItem } from "./textureForItem";

test.for([
  { orientation: "awayLeft", view: "unturned", texture: "texture-mirror_d1" },
  { orientation: "awayRight", view: "unturned", texture: "texture-mirror_d3" },
  { orientation: "awayLeft", view: "clockwise", texture: "texture-mirror_d3" },
  { orientation: "awayRight", view: "clockwise", texture: "texture-mirror_d1" },
  {
    orientation: "awayLeft",
    view: "anticlockwise",
    texture: "texture-mirror_d3",
  },
  {
    orientation: "awayRight",
    view: "anticlockwise",
    texture: "texture-mirror_d1",
  },
  { orientation: "awayLeft", view: "halfway", texture: "texture-mirror_d1" },
  { orientation: "awayRight", view: "halfway", texture: "texture-mirror_d3" },
] as const)(
  "a mirror facing $orientation in a view turned $view is $texture",
  ({ orientation, view, texture }) => {
    const cameraAngles = {
      unturned: cameraAngleBase,
      clockwise: quarterTurnClockwise,
      anticlockwise: quarterTurnAnticlockwise,
      halfway: halfTurn,
    };
    expect(
      textureForItem(
        {
          type: "mirror",
          position: { x: 0, y: 0, z: 0 },
          config: { orientation },
        },
        "blacktooth",
        cameraAngles[view],
      ),
    ).toBe(texture);
  },
);
