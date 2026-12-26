import type { Sprite } from "pixi.js";

import type { UnionOfAllItemInPlayTypes } from "../../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type {
  CharacterName,
  IndividualCharacterName,
} from "../../../../model/modelTypes";
import { isTextureId } from "../../../../sprites/assertIsTextureId";
import type { AppSpritesheet } from "../../../../sprites/spritesheet/AppSpritesheet";
import type { BaseTextureIdWithPrefix } from "../../../../sprites/spritesheet/spritesheetData/makeSpritesheetData";
import { rotateXy } from "../../../../utils/vectors/rotateXy";
import {
  type DirectionIndexXy4,
  type DirectionIndexXy8,
  directionIndexXy8,
  nonZeroClosestDirectionIndexXy4,
  nonZeroClosestDirectionIndexXy8,
} from "../../../../utils/vectors/vectors";
import { blockSizePx } from "../../../physics/mechanicsConstants";
import { createSprite } from "../../createSprite";
import type { ItemAppearance } from "../ItemAppearance";
import { characterAction } from "../playable/characterAction";

type RenderPropsXy4 = {
  resolvedFacingIndexXy4: DirectionIndexXy4;
};

type MaskIdOfTexture<TextureId, DirectionIndex extends DirectionIndexXy8> =
  TextureId extends `shadowMask.${infer MaskId}.d${DirectionIndex}` ? MaskId
  : never;

/**
 * the shadow masks with textures for facing away and right, flipped for the
 * other two xy4 directions
 */
type DirectionalShadowMaskId = MaskIdOfTexture<
  BaseTextureIdWithPrefix<"shadowMask">,
  typeof directionIndexXy8.away
> &
  MaskIdOfTexture<
    BaseTextureIdWithPrefix<"shadowMask">,
    typeof directionIndexXy8.right
  >;

/**
 * the types of item whose state has the direction they face
 */
type FacingItemType = Extract<
  UnionOfAllItemInPlayTypes,
  { state: { direction: unknown } }
>["type"];

export const directionalShadowMaskAppearanceXy4 =
  (
    shadowMaskBaseShadowId: DirectionalShadowMaskId,
    heightBlocks: number = 1,
  ): ItemAppearance<FacingItemType, RenderPropsXy4, Sprite> =>
  ({
    renderContext: {
      general: { spritesheets, cameraAngle },
      item: {
        state: { direction },
      },
    },
    currentRendering,
  }) => {
    const currentlyRenderedProps = currentRendering?.renderProps;
    // rotate the facing by the continuous camera angle so the shadow matches
    // how the item appears once the camera has turned, stepping through
    // intermediate facings mid-turn in lockstep with the appearance it masks:
    const rotatedFacing = rotateXy(direction, cameraAngle);
    const resolvedFacingIndexXy4 = nonZeroClosestDirectionIndexXy4(
      rotatedFacing.x,
      rotatedFacing.y,
    );

    const render =
      currentlyRenderedProps === undefined ||
      resolvedFacingIndexXy4 !== currentlyRenderedProps.resolvedFacingIndexXy4;

    if (!render) {
      return "no-update";
    }
    const sprite: Sprite = createSprite({
      textureId:
        (
          resolvedFacingIndexXy4 === directionIndexXy8.left ||
          resolvedFacingIndexXy4 === directionIndexXy8.away
        ) ?
          `shadowMask.${shadowMaskBaseShadowId}.d${directionIndexXy8.away}`
        : `shadowMask.${shadowMaskBaseShadowId}.d${directionIndexXy8.right}`,
      spritesheet: spritesheets.shadowSpritesheet,
    });

    sprite.y = -(blockSizePx.z * (heightBlocks - 1));

    sprite.scale.x =
      (
        resolvedFacingIndexXy4 === directionIndexXy8.away ||
        resolvedFacingIndexXy4 === directionIndexXy8.right
      ) ?
        1
      : -1;

    return {
      output: sprite,
      renderProps: { resolvedFacingIndexXy4 },
    };
  };

type PlayableShadowMaskRenderProps = {
  resolvedFacingIndexXy8: DirectionIndexXy8;
  falling: boolean;
};

const flipXy8: Partial<Record<DirectionIndexXy8, DirectionIndexXy8>> = {
  [directionIndexXy8.left]: directionIndexXy8.away,
  [directionIndexXy8.towardsLeft]: directionIndexXy8.awayRight,
  [directionIndexXy8.towards]: directionIndexXy8.right,
};

const getPlayableShadowMaskTextureId = (
  playableName: IndividualCharacterName,
  falling: boolean,
  directionIndex: DirectionIndexXy8,
  spritesheet: AppSpritesheet,
): BaseTextureIdWithPrefix<`shadowMask.${IndividualCharacterName}`> => {
  if (!falling) {
    return `shadowMask.${playableName}.d${directionIndex}`;
  }

  // not every direction has falling art of its own:
  const fallingShadowMaskTextureId =
    `shadowMask.${playableName}.falling.d${directionIndex}` as const;

  return isTextureId(fallingShadowMaskTextureId, spritesheet.data) ?
      fallingShadowMaskTextureId
    : `shadowMask.${playableName}.d${directionIndex}`;
};

export const playableShadowMaskAppearanceXy8 =
  <ShadowMaskBaseShadowTextureId extends IndividualCharacterName>(
    shadowMaskBaseShadowTextureId: ShadowMaskBaseShadowTextureId,
    heightBlocks: number = 1,
  ): ItemAppearance<
    "sceneryPlayer" | CharacterName,
    PlayableShadowMaskRenderProps,
    Sprite
  > =>
  ({
    renderContext: {
      general: { spritesheets, cameraAngle },
      item,
    },
    currentRendering,
  }) => {
    const falling = characterAction(item) === "falling";

    const currentlyRenderedProps = currentRendering?.renderProps;
    // rotate the facing by the continuous camera angle so the shadow matches
    // how the character appears once the camera has turned. During a
    // rotation the player steps through the intermediate facings along
    // θ(t), so its shadow does too:
    const rotatedFacing = rotateXy(item.state.visualFacingVector, cameraAngle);
    const resolvedFacingIndexXy8 = nonZeroClosestDirectionIndexXy8(
      rotatedFacing.x,
      rotatedFacing.y,
    );

    const render =
      currentlyRenderedProps === undefined ||
      resolvedFacingIndexXy8 !==
        currentlyRenderedProps.resolvedFacingIndexXy8 ||
      falling !== currentlyRenderedProps.falling;

    if (!render) {
      return "no-update";
    }

    const flippedDirectionIndex = flipXy8[resolvedFacingIndexXy8];
    const shadowMaskDirectionIndex =
      flippedDirectionIndex ?? resolvedFacingIndexXy8;

    const spritesheet = spritesheets.shadowSpritesheet;

    const textureId = getPlayableShadowMaskTextureId(
      shadowMaskBaseShadowTextureId,
      falling,
      shadowMaskDirectionIndex,
      spritesheet,
    );

    const sprite: Sprite = createSprite({
      textureId,
      spritesheet,
    });

    sprite.y = -(blockSizePx.z * (heightBlocks - 1));

    sprite.scale.x = flippedDirectionIndex === undefined ? 1 : -1;

    return {
      output: sprite,
      renderProps: { resolvedFacingIndexXy8, falling },
    };
  };
