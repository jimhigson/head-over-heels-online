import type { SpritesheetData, SpritesheetFrameData } from "pixi.js";
import type { MergeDeep } from "type-fest";

import { fromAllEntries } from "../../../utils/entries";
import { octantIndexOfDirection } from "../../../utils/vectors/octantIndexOfDirection.ts" with { type: "macro" };
import type { Xy } from "../../../utils/vectors/vectors";
import { type SceneryName, type Wall, wallTiles } from "../../planets";
import type { AnimationsOfFrames } from "./AnimationsOfFrames";
import {
  doorFrames,
  type DoorFrameTextureName,
  type SceneryWithOwnDoors,
  sceneryWithOwnDoors,
} from "./doorSpritesheetData";
import { seriesOfNumberedTextures } from "./spriteGenerators";
import { floorTileSize, wallTileSize } from "./textureSizes";
import { withSpeed } from "./withSpeed";

/**
 * the wall ids for a scenery, keeping each scenery paired with its own wall
 * tile names (a plain `${SceneryName}.wall.${Wall<SceneryName>}` template
 * would admit every scenery × tile combination)
 */
export type WallTextureId<
  PS extends SceneryName,
  TDark extends ".dark" | "",
> = string &
  {
    [P in PS]: {
      // wall art exists for the two far-side facings only: d0 (left) and
      // d2 (away) in the octant ring numbering:
      [D in TDark]: `${P}${TDark}.wall.${Wall<P>}.${"d0" | "d2"}`;
    };
  }[PS][TDark];

export type BackgroundTextureId<
  SN extends SceneryName,
  TDark extends ".dark" | "",
> =
  | `${SN}${TDark}.floor`
  | (SN extends SceneryWithOwnDoors ? DoorFrameTextureName<`${SN}${TDark}`>
    : never)
  | WallTextureId<SN, TDark>;

const backgroundFrames = <SN extends SceneryName, TDark extends ".dark" | "">(
  planet: SN,
  startX: number,
  startY: number,
  isDark: TDark,
): Record<BackgroundTextureId<SN, TDark>, SpritesheetFrameData> => {
  const hasDoor = (sceneryWithOwnDoors as readonly SceneryName[]).includes(
    planet,
  );

  type GeneratorTuple = [BackgroundTextureId<SN, TDark>, SpritesheetFrameData];

  function* backgroundFramesGenerator(
    planet: SN,
    startX: number,
    startY: number,
  ): Generator<GeneratorTuple> {
    const walls = wallTiles[planet];

    const { w, h } = wallTileSize;
    const yStep = w >> 1;

    for (let i = 0; i < walls.length; i++) {
      // left-facing wall art:
      yield [
        `${planet}${isDark}.wall.${walls[i]}.d${octantIndexOfDirection("left")}`,
        {
          frame: {
            x: startX - w * (i + 1),
            y: startY + yStep * i,
            ...wallTileSize,
          },
        },
      ];
      // away-facing wall art:
      yield [
        `${planet}${isDark}.wall.${walls[i]}.d${octantIndexOfDirection("away")}`,
        {
          frame: {
            x: startX + w * i,
            y: startY + yStep * i,
            ...wallTileSize,
          },
        },
      ];
    }

    yield [
      `${planet}${isDark}.floor`,
      {
        frame: {
          x: startX - w,
          y: startY + h,
          ...floorTileSize,
        },
      },
    ];

    if (hasDoor) {
      const doorY = startY + yStep * walls.length - 1;
      yield* doorFrames(`${planet as SN & SceneryWithOwnDoors}${isDark}`, "x", {
        x: startX + w * walls.length,
        y: doorY,
      }) as Generator<GeneratorTuple>;

      yield* doorFrames(`${planet as SN & SceneryWithOwnDoors}${isDark}`, "y", {
        x: startX - w * walls.length - 1,
        y: doorY,
      }) as Generator<GeneratorTuple>;
    }
  }

  type TextureName = BackgroundTextureId<SN, TDark>;

  return Object.fromEntries(
    backgroundFramesGenerator(planet, startX, startY),
  ) as Record<TextureName, SpritesheetFrameData>;
};

const floorEdgeSize = { w: 16, h: 13 };
const floorEdgeHalfSize = { w: 8, h: 9 };

/**
 * the half of a door's legs nearer to the camera, or further from it
 */
export type DoorLegsHalf = "far" | "near";

type DoorLegPrefix<S extends "generic" | SceneryName, Dark extends boolean> =
  Dark extends true ? `${S}.dark` : S;

type DoorLegTextureId<
  S extends "generic" | SceneryName,
  Dark extends boolean,
> = `${DoorLegPrefix<S, Dark>}.door.legs.${"base" | "pillar" | "threshold"}.${"d0" | "d2"}.${DoorLegsHalf}`;
type SpritesheetFrameDataMaybeWithPivot = MergeDeep<
  SpritesheetFrameData,
  { frame: { pivot?: Xy } }
>;

const doorLegsFrames = <
  S extends "generic" | SceneryName,
  Dark extends boolean = false,
>(
  scenery: S,
  centrePosition: Xy,
  isDark?: Dark,
): Record<DoorLegTextureId<S, Dark>, SpritesheetFrameDataMaybeWithPivot> => {
  const prefix = isDark ? `${scenery}.dark` : scenery;
  // the away art's far half is above and to the right of its near half, and
  // the left art mirrors it:
  const awayArtX = centrePosition.x - 40;
  const leftArtEndX = centrePosition.x + 41;

  function* doorLegsFramesGen(): Generator<
    [DoorLegTextureId<S, Dark>, SpritesheetFrameDataMaybeWithPivot]
  > {
    // x is from the outside edge of the near half, and y from the top of the far half:
    for (const { part, half, yOffset, x, y, w, h, pivotX, pivotY } of [
      // near halves are wider, since their end shows:
      {
        part: "threshold",
        half: "near",
        yOffset: 0,
        x: 0,
        y: 0,
        w: 24,
        h: 24,
        pivotX: 8,
        pivotY: 21,
      },
      {
        part: "threshold",
        half: "far",
        yOffset: 0,
        x: 24,
        y: 0,
        w: 16,
        h: 24,
        pivotX: 0,
        pivotY: 13,
      },
      {
        part: "pillar",
        half: "near",
        yOffset: 25,
        x: 0,
        y: 5,
        w: 24,
        h: 15,
        pivotX: 8,
        pivotY: 12,
      },
      {
        part: "pillar",
        half: "far",
        yOffset: 25,
        x: 24,
        y: 0,
        w: 16,
        h: 12,
        pivotX: 0,
        pivotY: 9,
      },
      {
        part: "base",
        half: "near",
        yOffset: 46,
        x: 0,
        y: 5,
        w: 24,
        h: 15,
        pivotX: 8,
        pivotY: 12,
      },
      // the far base is drawn one pixel over the near one:
      {
        part: "base",
        half: "far",
        yOffset: 46,
        x: 23,
        y: 0,
        w: 17,
        h: 10,
        pivotX: 1,
        pivotY: 9,
      },
    ] as const) {
      yield [
        `${prefix}.door.legs.${part}.d${octantIndexOfDirection(
          "left",
        )}.${half}` as DoorLegTextureId<S, Dark>,
        {
          frame: {
            x: leftArtEndX - x - w,
            y: centrePosition.y + yOffset + y,
            w,
            h,
            pivot: { x: w - pivotX, y: pivotY },
          },
        },
      ];
      yield [
        `${prefix}.door.legs.${part}.d${octantIndexOfDirection(
          "away",
        )}.${half}` as DoorLegTextureId<S, Dark>,
        {
          frame: {
            x: awayArtX + x,
            y: centrePosition.y + yOffset + y,
            w,
            h,
            pivot: { x: pivotX, y: pivotY },
          },
        },
      ];
    }
  }

  return fromAllEntries(doorLegsFramesGen());
};

const yPeriod = 74;
const x = 834;
let y = 53;
const frames = {
  ...backgroundFrames("egyptus", x, y, ""),
  ...backgroundFrames("egyptus", x, (y += yPeriod), ".dark"), // actually different
  ...backgroundFrames("moonbase", x, (y += yPeriod), ""),
  ...backgroundFrames("moonbase", x, (y += yPeriod), ".dark"), // actually different
  ...backgroundFrames("bookworld", x, (y += yPeriod), ""),
  ...backgroundFrames("jail", x, (y += yPeriod), ""),
  ...backgroundFrames("blacktooth", x, (y += yPeriod), ""),
  ...backgroundFrames("blacktooth", x, (y += yPeriod), ".dark"), // actually different
  ...backgroundFrames("penitentiary", x, (y += yPeriod), ""),
  ...backgroundFrames("market", x, (y += yPeriod), ""),
  ...backgroundFrames("safari", x, (y += yPeriod), ""),

  // the two near floor edges, as a subset of the cardinal ring: d6 =
  // towards, d4 = right (the far edges d0/d2 are never drawn):
  [`floorEdge.d${octantIndexOfDirection("towards")}` as const]: {
    frame: { x: 244, y: 589, ...floorEdgeSize, pivot: { x: 15, y: 4 } },
  },
  [`floorEdge.half.d${octantIndexOfDirection("towards")}` as const]: {
    frame: { x: 244, y: 589, ...floorEdgeHalfSize, pivot: { x: 7, y: 0 } },
  },
  [`floorEdge.d${octantIndexOfDirection("right")}` as const]: {
    frame: { x: 261, y: 589, ...floorEdgeSize, pivot: { x: 0, y: 4 } },
  },
  [`floorEdge.half.d${octantIndexOfDirection("right")}` as const]: {
    frame: { x: 261, y: 593, ...floorEdgeHalfSize, pivot: { x: 0, y: 0 } },
  },
  "floorOverdraw.cornerNearWall": {
    frame: { x: 405, y: 654, w: wallTileSize.w, h: 8 },
  },
  [`shadow.wall.d${octantIndexOfDirection("away")}` as const]: {
    frame: { x: 255, y: 552, w: 36, h: 16 },
  },
  [`shadow.doorFrame.top.d${octantIndexOfDirection("away")}` as const]: {
    frame: { x: 255, y: 519, w: 36, h: 32, pivot: { x: 17, y: 31 } },
  },
  "generic.floor.deadly": {
    frame: { x: 785, y: 462, ...floorTileSize },
  },
  "generic.dark.floor.deadly": {
    frame: { x: 785, y: 479, ...floorTileSize },
  },

  ...doorLegsFrames("generic", { x: 264, y: 615 }),
  ...doorLegsFrames("moonbase", { x: 955, y: 173 }),
  ...doorLegsFrames("moonbase", { x: 955, y: 387 }, true),

  [`shadowMask.door.legs.threshold.d${octantIndexOfDirection("away")}.near` as const]:
    {
      frame: { x: 292, y: 547, w: 16, h: 21, pivot: { x: 0, y: 21 } },
    },
  [`shadowMask.door.legs.threshold.d${octantIndexOfDirection("away")}.far` as const]:
    {
      frame: { x: 308, y: 547, w: 16, h: 21, pivot: { x: 0, y: 13 } },
    },
  [`generic.door.floatingThreshold.d${octantIndexOfDirection("left")}` as const]:
    {
      frame: {
        x: 271,
        y: 569,
        w: 26,
        h: 19,

        pivot: { x: 18, y: 12 },
      },
    },
  [`generic.door.floatingThreshold.d${octantIndexOfDirection("away")}` as const]:
    {
      frame: {
        x: 244,
        y: 569,
        w: 26,
        h: 19,

        pivot: { x: 8, y: 12 },
      },
    },
  // the floating threshold's shadow and mask pivots are sensitive to the depth
  // of the door legs bb. They are accurate to the sprite, but still slightly
  // off because the rendering of this makes it 0.5 blocks deep, whereas it is
  // actually slightly more (like ~0.6 or similar)
  [`shadowMask.door.floatingThreshold.d${octantIndexOfDirection("away")}.near` as const]:
    {
      frame: { x: 321, y: 594, w: 24, h: 21, pivot: { x: 8, y: 20 } },
    },
  [`shadowMask.door.floatingThreshold.d${octantIndexOfDirection("away")}.far` as const]:
    {
      frame: { x: 345, y: 594, w: 18, h: 21, pivot: { x: 0, y: 12 } },
    },
  [`shadow.door.floatingThreshold.d${octantIndexOfDirection("away")}.near` as const]:
    {
      frame: { x: 364, y: 594, w: 24, h: 21, pivot: { x: 8, y: 20 } },
    },
  [`shadow.door.floatingThreshold.d${octantIndexOfDirection("away")}.far` as const]:
    {
      frame: { x: 388, y: 594, w: 18, h: 21, pivot: { x: 0, y: 12 } },
    },
  ...seriesOfNumberedTextures(
    `moonbase.wall.screen.window1.d${octantIndexOfDirection("away")}`,
    3,
    {
      x: 883,
      y: 217,
    },
    { w: 10, h: 7 },
  ),
  ...seriesOfNumberedTextures(
    `moonbase.wall.screen.window2.d${octantIndexOfDirection("away")}`,
    2,
    {
      x: 867,
      y: 209,
    },
    { w: 10, h: 7 },
  ),
  ...seriesOfNumberedTextures(
    `moonbase.wall.screen.window3.d${octantIndexOfDirection("away")}`,
    4,
    {
      x: 851,
      y: 201,
    },
    { w: 10, h: 7 },
  ),
  [`moonbase.wallDoorTransition.d${octantIndexOfDirection("away")}` as const]: {
    frame: {
      x: 971,
      y: 247,
      ...wallTileSize,
    },
  },
  [`moonbase.wallDoorTransition.d${octantIndexOfDirection("away")}.dark` as const]:
    {
      frame: {
        x: 971,
        y: 321,
        ...wallTileSize,
      },
    },
  [`moonbase.wallDoorTransition.d${octantIndexOfDirection("away")}.mask` as const]:
    {
      frame: {
        x: 988,
        y: 247,
        ...wallTileSize,
      },
    },
  [`moonbase.wallDoorTransition.d${octantIndexOfDirection("left")}` as const]: {
    frame: {
      x: 681,
      y: 247,
      ...wallTileSize,
    },
  },
  [`moonbase.wallDoorTransition.d${octantIndexOfDirection("left")}.dark` as const]:
    {
      frame: {
        x: 681,
        y: 321,
        ...wallTileSize,
      },
    },
  [`moonbase.wallDoorTransition.d${octantIndexOfDirection("left")}.mask` as const]:
    {
      frame: {
        x: 664,
        y: 247,
        ...wallTileSize,
      },
    },
} as const;

export const scenerySpritesheetData = {
  frames,
  animations: {
    [`moonbase.wall.screen.window1.d${octantIndexOfDirection("away")}` as const]:
      withSpeed(
        [
          `moonbase.wall.screen.window1.d${octantIndexOfDirection("away")}.1`,
          `moonbase.wall.screen.window1.d${octantIndexOfDirection("away")}.2`,
          `moonbase.wall.screen.window1.d${octantIndexOfDirection("away")}.3`,
        ] as const,
        1 / 16,
      ),
    [`moonbase.wall.screen.window2.d${octantIndexOfDirection("away")}` as const]:
      withSpeed(
        [
          `moonbase.wall.screen.window2.d${octantIndexOfDirection("away")}.1`,
          `moonbase.wall.screen.window2.d${octantIndexOfDirection("away")}.1`,
          `moonbase.wall.screen.window2.d${octantIndexOfDirection("away")}.2`,
        ] as const,
        1 / 16,
      ),
    [`moonbase.wall.screen.window3.d${octantIndexOfDirection("away")}` as const]:
      withSpeed(
        [
          `moonbase.wall.screen.window3.d${octantIndexOfDirection("away")}.1`,
          `moonbase.wall.screen.window3.d${octantIndexOfDirection("away")}.2`,
          `moonbase.wall.screen.window3.d${octantIndexOfDirection("away")}.3`,
          `moonbase.wall.screen.window3.d${octantIndexOfDirection("away")}.4`,
          `moonbase.wall.screen.window3.d${octantIndexOfDirection("away")}.4`,
        ] as const,
        1 / 16,
      ),
  },
} as const satisfies Pick<
  SpritesheetData,
  "animations" | "frames"
> satisfies AnimationsOfFrames<keyof typeof frames>;
