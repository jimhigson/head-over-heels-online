import { Container, Sprite, Texture } from "pixi.js";

import type { MirrorOrientation } from "../../../../model/MirrorOrientation";
import { spriteFlipXAtAngle } from "../../../../utils/vectors/resolveCameraRelativeVector";
import type { Xy } from "../../../../utils/vectors/vectors";
import { blockSizePx } from "../../../physics/mechanicsConstants";
import { createSprite } from "../../createSprite";
import {
  asItemRenderContext,
  type ItemLeafRenderContext,
} from "../../ItemRenderContexts";
import type { ItemAppearance } from "../ItemAppearance";
import { ReflectionRenderers } from "./ReflectionRenderers";

/**
 * how long the 90° spin animates when an item knocks a mirror round, in ms -
 * long enough for the eye to catch the in-between pane
 */
const mirrorFlipMs = 200;

/** the mirror pane direction number - four panes 1/8 turn apart */
type MirrorPaneNumber = 0 | 1 | 2 | 3;

const quarterPi = Math.PI / 4;

/**
 * the mirror pane to show, as a direction number `d0..d3` - the four
 * orientations a 45° pane shows, each 1/8 turn apart, `d3` being the face-on
 * (reflective) pane. A pure function of the camera angle and the mirror's
 * facing: as either turns, `round()` steps through the numbers.
 *
 * A mirror plane runs along one of the two xy-diagonals (`awayLeft` = 1/8 turn,
 * `awayRight` = 3/8); the camera rotation adds to that (same `+θ` sense as the
 * reflection resolve). When an item has
 * just spun the mirror 90°, its facing is interpolated back from the pre-flip
 * orientation over {@link mirrorFlipMs} (the way it {@link rotates}), so `round()` passes through the in-between pane rather than
 * jumping - "the frame between the previous two".
 */
export const resolveMirrorPaneNumber = (
  cameraAngle: Xy,
  orientation: MirrorOrientation,
  roomTime: number,
  /** when the mirror was last spun by an item, or undefined if never */
  flippedAtRoomTime: number | undefined,
  /** which way that spin turned the mirror */
  rotates: "anticlockwise" | "clockwise" | undefined,
): { number: MirrorPaneNumber; faceOn: boolean } => {
  const cameraEighths = Math.atan2(cameraAngle.y, cameraAngle.x) / quarterPi;
  // the settled facing in 1/8 turns: awayLeft = 1, awayRight = 3:
  const facing = orientation === "awayLeft" ? 1 : 3;

  const flipProgress =
    flippedAtRoomTime === undefined ? 1 : (
      Math.min((roomTime - flippedAtRoomTime) / mirrorFlipMs, 1)
    );
  // interpolate back from the pre-flip facing (90° = 2 eighths away, the way it
  // rotates) so the in-between pane shows mid-spin:
  const facingEighths =
    flipProgress >= 1 ? facing : (
      facing - (rotates === "clockwise" ? 1 : -1) * 2 * (1 - flipProgress)
    );

  // the mod-4 result is provably one of 0..3, which TS can't infer:
  const number = (((Math.round(facingEighths + cameraEighths) % 4) + 4) %
    4) as MirrorPaneNumber;
  return { number, faceOn: number === 3 };
};

type MirrorRenderProps = {
  /** the pane shown, by direction number (see resolveMirrorPaneNumber) */
  number: MirrorPaneNumber;
  /**
   * the live per-reflected-item renderers, kept across ticks so each reflected
   * item animates and reuses its rendering. Present only while the face-on pane
   * is showing reflections.
   */
  reflections?: ReflectionRenderers;
};

/**
 * the reflective surface's interior, in screen px relative to the mirror's
 * origin - the area reflections are clipped to. Matches the art: texture
 * rows 9..19, columns 2..29 of the 32x28 cell, anchored bottom-middle
 */
const surfaceMaskRect = { x: -13, y: -18, w: 26, h: 11 };

const addPivotSprite = (
  restOfMirrorRendering: Container,
  renderContext: ItemLeafRenderContext<"mirror">,
) => {
  const {
    item: {
      config: {
        times: { z: timesZ },
      },
    },
    general: { spritesheets, cameraAngle },
  } = renderContext;

  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;
  // the pivot caps flip on odd quarter turns so their painted shading stays
  // on their world faces (light source fixed in the world):
  const flipX = spriteFlipXAtAngle(cameraAngle);
  const container = new Container();
  container.addChild(
    createSprite({
      textureId: "mirror.bottom",
      flipX,
      spritesheet,
    }),
  );
  container.addChild(restOfMirrorRendering);
  container.addChild(
    createSprite({
      textureId: "mirror.top",
      flipX,
      spritesheet,
      y: -(timesZ - 1) * blockSizePx.z,
    }),
  );
  return container;
};

/**
 * build the face-on pane around the (persistent, externally-owned) reflections
 * container: the mirror sprite behind, the masked reflections, and the glassy
 * glint streaks over the top. Only rebuilt when the pane geometry changes.
 */
const buildFaceOnPane = (
  renderContext: ItemLeafRenderContext<"mirror">,
  reflections: Container,
): Container => {
  const {
    item: {
      config: { times },
    },
    general: { spritesheets },
  } = renderContext;
  const { z: timesZ } = times;
  const { spritesheetForCurrentRoom: spritesheet } = spritesheets;

  const rendering = new Container({ label: "mirror" });
  rendering.addChild(
    createSprite({
      textureId: "mirror.d3",
      times,
      spritesheet,
    }),
  );

  // one mask rectangle per block of the (possibly stacked) pane's surface:
  const mask = new Container({ label: "mirrorSurfaceMask" });
  for (let row = 0; row < timesZ; row++) {
    const rowMask = new Sprite(Texture.WHITE);
    rowMask.x = surfaceMaskRect.x;
    rowMask.y = surfaceMaskRect.y - row * blockSizePx.z;
    rowMask.width = surfaceMaskRect.w;
    rowMask.height = surfaceMaskRect.h;
    mask.addChild(rowMask);
  }
  reflections.mask = mask;
  rendering.addChild(mask);
  // reflected items draw from the mirror-reflection spritesheet variant (via
  // isReflection in their context), so the container needs no recolouring filter:
  rendering.addChild(reflections);

  // front-frame of the mirror in front of the reflection:
  rendering.addChild(
    createSprite({
      textureId: "mirror.d3.front",
      times,
      spritesheet,
    }),
  );

  return rendering;
};

export const mirrorAppearance: ItemAppearance<"mirror", MirrorRenderProps> = ({
  renderContext,
  currentRendering,
  tickContext,
}) => {
  const {
    item,
    room: { roomTime },
    general: { spritesheets, cameraAngle },
  } = renderContext;
  const { orientation, flippedAtRoomTime, rotates } = item.state;

  // the pane shown is a pure function of the (possibly mid-turn) camera angle
  // and the mirror's facing, as a direction number d0..d3 snapped to the
  // nearest 1/8 turn - d3 face-on (reflective), d1 edge-on, d0/d2 the
  // axis-aligned panes between. An item spinning the mirror interpolates its
  // facing so the number steps through the in-between pane:
  const { number, faceOn } = resolveMirrorPaneNumber(
    cameraAngle,
    orientation,
    roomTime,
    flippedAtRoomTime,
    rotates,
  );

  const prevRenderProps = currentRendering?.renderProps;

  // only the face-on (d3) pane has a visible reflective surface; the edge-on
  // and axis-aligned panes are static slivers with no reflection:
  if (faceOn) {
    const existingReflections = prevRenderProps?.reflections;

    if (existingReflections) {
      existingReflections.tick(tickContext);
      return "no-update";
    }

    // keep the per-item reflection renderers alive across ticks so they
    // animate and reuse, rather than being rebuilt each frame:
    const reflections = new ReflectionRenderers(
      item,
      // reflections render other items with the full pipeline context - the
      // mirror never renders standalone:
      asItemRenderContext(renderContext),
    );

    reflections.tick(tickContext);

    return {
      output: addPivotSprite(
        buildFaceOnPane(renderContext, reflections.container),
        renderContext,
      ),
      renderProps: { number, reflections },
    };
  }

  // edge-on / axis-aligned panes are static sprites - only (re)build when the
  // number actually changed; otherwise keep the existing one. (prevRenderProps
  // being set implies there is a current rendering to keep.)
  if (
    prevRenderProps !== undefined &&
    prevRenderProps.reflections === undefined &&
    prevRenderProps.number === number
  ) {
    return "no-update";
  }

  const mirrorCells = createSprite({
    textureId: `mirror.d${number}`,
    times: item.config.times,
    spritesheet: spritesheets.spritesheetForCurrentRoom,
  });

  return {
    output: addPivotSprite(mirrorCells, renderContext),
    renderProps: { number },
  };
};

if (import.meta.vitest !== undefined) {
  const { expect, test } = import.meta.vitest;

  const at = (deg: number): Xy => ({
    x: Math.cos((deg * Math.PI) / 180),
    y: Math.sin((deg * Math.PI) / 180),
  });

  const settled = (cameraAngle: Xy, orientation: MirrorOrientation) =>
    resolveMirrorPaneNumber(cameraAngle, orientation, 0, undefined, undefined);

  type CameraCase = readonly [MirrorOrientation, number, number, boolean];

  // every 1/8 turn for both orientations: d3 face-on / d1 edge-on at the quarters,
  // the axis-aligned d0 / d2 at the 45° angles between (d3 is the only face-on):
  const eighths: readonly CameraCase[] = [
    ["awayLeft", 0, 1, false],
    ["awayLeft", 45, 2, false],
    ["awayLeft", 90, 3, true],
    ["awayLeft", 135, 0, false],
    ["awayLeft", 180, 1, false],
    ["awayLeft", 225, 2, false],
    ["awayLeft", 270, 3, true],
    ["awayLeft", 315, 0, false],
    ["awayRight", 0, 3, true],
    ["awayRight", 45, 0, false],
    ["awayRight", 90, 1, false],
    ["awayRight", 135, 2, false],
    ["awayRight", 180, 3, true],
    ["awayRight", 225, 0, false],
    ["awayRight", 270, 1, false],
    ["awayRight", 315, 2, false],
  ];

  test.for(eighths)(
    "mirror %s at %d° shows pane d%d (faceOn %s)",
    ([orientation, deg, number, faceOn]) => {
      expect(settled(at(deg), orientation)).toEqual({ number, faceOn });
    },
  );

  // arbitrary mid-transition camera angles snap to the nearest 1/8 (~22.5°):
  test.for([
    [20, 1],
    [30, 2],
    [60, 2],
    [80, 3],
  ] as const)("mirror awayLeft at %d° snaps to pane d%d", ([deg, number]) => {
    expect(settled(at(deg), "awayLeft").number).toBe(number);
  });

  // an item spinning the mirror 90° (now awayRight) interpolates from the
  // pre-flip pane through the in-between, at a settled (0°) camera:
  type FlipCase = readonly [
    rotates: "anticlockwise" | "clockwise",
    // flippedAt = 0, so this is ms into the spin:
    roomTime: number,
    expectedPaneNumber: number,
    expectedFaceOn: boolean,
  ];
  const flips: readonly FlipCase[] = [
    ["clockwise", 0, 1, false], // start: still the pre-flip d1
    ["clockwise", mirrorFlipMs / 2, 2, false], // halfway: the in-between d2
    ["clockwise", mirrorFlipMs, 3, true], // settled: face-on d3
    ["clockwise", mirrorFlipMs * 3, 3, true], // clamped past the window
    ["anticlockwise", mirrorFlipMs / 2, 0, false], // the other way sweeps through d0
  ];

  test.for(flips)(
    "mirror spun %s, %dms in, shows pane d%d",
    ([rotates, roomTime, number, faceOn]) => {
      expect(
        resolveMirrorPaneNumber(at(0), "awayRight", roomTime, 0, rotates),
      ).toEqual({ number, faceOn });
    },
  );
}
