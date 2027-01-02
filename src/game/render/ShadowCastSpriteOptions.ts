import type {
  BaseAnimationIdWithPrefix,
  BaseTextureIdWithPrefix,
} from "../../sprites/spritesheet/spritesheetData/makeSpritesheetData";

export type ShadowCastSpriteOptions =
  | {
      /**
       * gives the texture for each block of an item with repetition, where
       * they don't all cast the same shadow
       */
      subSpriteVariations: (
        x: number,
        y: number,
        z: number,
      ) => { textureId: BaseTextureIdWithPrefix<"shadow"> };
      textureId?: undefined;
      animationId?: undefined;
      flipX?: boolean;
      flipsOnOddQuarterCameraTurns?: boolean;
    }
  | {
      textureId: BaseTextureIdWithPrefix<"shadow">;
      animationId?: undefined;
      flipX?: boolean;
      /** should we flip the shadow when the camera's x and y is
       * projected as reversed? */
      flipsOnOddQuarterCameraTurns?: boolean;
    }
  | {
      textureId?: undefined;
      animationId: BaseAnimationIdWithPrefix<"shadow">;
      flipX?: boolean;
      flipsOnOddQuarterCameraTurns?: boolean;
    };
