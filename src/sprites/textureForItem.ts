import { playableTailwindSpriteClassname } from "../game/components/tailwindSprites/playableTailwindSpriteClassname";
import { resolveMirrorPaneNumber } from "../game/render/itemAppearances/mirror/resolveMirrorPaneNumber";
import type { JsonItemUnion } from "../model/json/JsonItem";
import { twClass } from "../utils/twClass.tsx" with { type: "macro" };
import { cameraAngleBase } from "../utils/vectors/cameraAngleVectors";
import {
  resolveSpriteDirectionIndexXy4,
  resolveSpriteDirectionIndexXy8,
  spriteFlipXAtAngle,
} from "../utils/vectors/resolveCameraRelativeVector";
import { unitVectors } from "../utils/vectors/unitVectors";
import {
  directionIndexXy8,
  directionsXy8Octants,
  type Xy,
} from "../utils/vectors/vectors";
import type { SceneryName } from "./planets";
import type {
  AnimatedTextureTailwindClass,
  TextureTailwindClass,
} from "./spritesheet/spritesheetData/TextureTailwindClass";

type TextureClass = AnimatedTextureTailwindClass | TextureTailwindClass;

/**
 * the texture class, with the flip class when the game draws it mirrored at
 * the camera angle
 */
export type ItemSpriteClassName =
  `${TextureClass} sprite-flip-x` | TextureClass;

/**
 * the classes for an item's sprite as seen from the camera angle: the art for
 * the direction it faces, with the horizontal flip that goes with that art
 */
export const textureForItem = (
  item: JsonItemUnion,
  scenery: SceneryName,
  cameraAngle: Xy = cameraAngleBase,
): ItemSpriteClassName => {
  const texture = textureClassForItem(item, scenery, cameraAngle);
  return (
      spriteFlipXAtAngle(cameraAngle) &&
        // a mirror has art for every way it can face, so is never flipped:
        item.type !== "mirror"
    ) ?
      `${texture} sprite-flip-x`
    : texture;
};

/**
 * the direction index of the art for a facing item - monsters and characters
 * face their config's direction, or towards when it has none
 */
const facingArtIndexXy4 = (item: JsonItemUnion, cameraAngle: Xy) =>
  resolveSpriteDirectionIndexXy4(
    "direction" in item.config ?
      unitVectors[item.config.direction]
    : unitVectors.towards,
    cameraAngle,
    false,
  );

const textureClassForItem = (
  item: JsonItemUnion,
  scenery: SceneryName,
  cameraAngle: Xy,
): AnimatedTextureTailwindClass | TextureTailwindClass => {
  switch (item.type) {
    case "block":
      switch (item.config.style) {
        case "organic":
          return item.config.disappearing?.on === "stand" ?
              twClass(`texture-block_organic_disappearing`)
            : twClass(`texture-block_organic`);
        case "artificial":
          return item.config.disappearing?.on === "stand" ?
              twClass(`texture-block_artificial_disappearing`)
            : twClass(`texture-block_artificial`);
        case "book":
          return twClass(`texture-book_d0`);
        case "tower": {
          switch (scenery) {
            case "moonbase":
              return twClass(`texture-tower_moonbase`);
            default:
              return twClass(`texture-tower`);
          }
        }
        default:
          item.config satisfies never;
      }
      break;
    case "barrier":
      switch (item.config.axis) {
        case "x":
          return twClass(`texture-barrier_d0`);
        case "y":
          return twClass(`texture-barrier_d2`);
        default:
          item.config.axis satisfies never;
      }
      break;
    case "pickup":
      switch (item.config.gives) {
        case "bag":
          return twClass(`texture-bag`);
        case "shield":
          return twClass(`texture-whiteRabbit_shield`);
        case "jumps":
          return twClass(`texture-whiteRabbit_jumps`);
        case "extra-life":
          return twClass(`texture-whiteRabbit_extra-life`);
        case "fast":
          return twClass(`texture-whiteRabbit_fast`);
        case "doughnuts":
          return twClass(`texture-doughnuts`);
        case "hooter":
          return twClass(`texture-hooter`);
        case "reincarnation":
          return twClass(`texture-fish_1`);
        case "scroll":
          return twClass(`texture-scroll`);
        case "crown":
          switch (item.config.planet) {
            case "blacktooth":
              return twClass(`texture-crown_blacktooth`);
            case "egyptus":
              return twClass(`texture-crown_egyptus`);
            case "bookworld":
              return twClass(`texture-crown_bookworld`);
            case "penitentiary":
              return twClass(`texture-crown_penitentiary`);
            case "safari":
              return twClass(`texture-crown_safari`);
            default:
              item.config.planet satisfies never;
          }
          break;
        default:
          item.config satisfies never;
      }
      break;
    case "sceneryCrown":
      switch (item.config.planet) {
        case "blacktooth":
          return twClass(`texture-crown_blacktooth`);
        case "egyptus":
          return twClass(`texture-crown_egyptus`);
        case "bookworld":
          return twClass(`texture-crown_bookworld`);
        case "penitentiary":
          return twClass(`texture-crown_penitentiary`);
        case "safari":
          return twClass(`texture-crown_safari`);
        default:
          item.config.planet satisfies never;
      }
      break;
    case "charles":
      return `texture-charles_d${facingArtIndexXy4(item, cameraAngle)}`;
    case "dalek":
      return twClass(`texture-dalek_1`);
    case "cyberman":
      return `texture-cyberman_d${facingArtIndexXy4(item, cameraAngle)}`;
    case "bubbleRobot":
    case "emperor":
      return twClass(`texture-bubbles_cold_2`);
    case "elephant":
    case "elephantHead":
      return `texture-elephant_d${facingArtIndexXy4(item, cameraAngle)}`;
    case "homingBot":
      return twClass(`texture-headlessBase`);
    case "monkey":
      return `texture-monkey_d${facingArtIndexXy4(item, cameraAngle)}`;
    case "emperorsGuardian":
      return twClass(`texture-ball`);
    case "turtle":
      return `texture-turtle_d${facingArtIndexXy4(item, cameraAngle)}_1`;
    case "helicopterBug":
      return twClass(`texture-helicopterBug_1`);
    case "skiHead":
      switch (item.config.style) {
        case "greenAndPink":
          return `texture-skiHead_greenAndPink_d${facingArtIndexXy4(item, cameraAngle)}`;
        case "starsAndStripes":
          return `texture-skiHead_starsAndStripes_d${facingArtIndexXy4(item, cameraAngle)}`;
        default:
          item.config.style satisfies never;
      }
      break;
    case "computerBot":
      return `texture-computerBot_d${facingArtIndexXy4(item, cameraAngle)}`;
    case "deadlyBlock":
      switch (item.config.style) {
        case "toaster":
          return twClass(`texture-toaster_1`);
        case "volcano":
          return twClass(`texture-volcano_1`);
        default:
          item.config.style satisfies never;
      }
      break;
    case "spikes":
      return twClass(`texture-spikes`);
    case "spring":
      return twClass(`texture-spring_compressed`);
    case "ball":
      return twClass(`texture-ball`);
    case "pushableBlock":
      return twClass(`texture-stepStool`);
    case "movingPlatform":
      return twClass(`texture-sandwich`);
    case "slidingBlock":
      switch (item.config.style) {
        case "book":
          return twClass(`texture-book_d2`);
        case "puck":
          return twClass(`texture-puck`);
        default:
          item.config.style satisfies never;
      }
      break;
    case "portableBlock":
      switch (item.config.style) {
        case "cube":
          return twClass(`texture-cube`);
        case "drum":
          return twClass(`texture-drum`);
        case "sticks":
          return twClass(`texture-sticks`);
        default:
          item.config.style satisfies never;
      }
      break;
    case "moveableDeadly":
      switch (item.config.style) {
        case "deadFish":
          return twClass(`texture-fish_1`);
        default:
          item.config.style satisfies never;
      }
      break;
    case "slidingDeadly":
      switch (item.config.style) {
        case "spikyBall":
          return twClass(`texture-spikyBall_1`);
        default:
          item.config.style satisfies never;
      }
      break;
    case "teleporter":
      return twClass(`texture-teleporter`);
    case "portableTeleporter":
      return twClass(`texture-portableTeleporter`);
    case "lift":
      return twClass(`texture-lift_static`);
    case "hushPuppy":
      return twClass(`texture-hushPuppy`);
    case "joystick":
      return twClass(`texture-joystick_ball`);
    case "switch":
      return twClass(`texture-switch_true`);
    case "conveyor":
      switch (item.config.direction) {
        case "away":
        case "towards":
          return twClass(`texture-conveyor_d2_1`);
        case "left":
        case "right":
          return twClass(`texture-conveyor_d0_1`);
        default:
          item.config satisfies never;
      }
      break;
    case "door":
      switch (item.config.direction) {
        case "away":
        case "towards":
          return twClass(`texture-door_frame_generic_d0_whole`);
        case "left":
        case "right":
          return twClass(`texture-door_frame_generic_d2_whole`);
        default:
          item.config.direction satisfies never;
      }
      break;
    case "player": {
      const facingXy8 =
        directionsXy8Octants[
          resolveSpriteDirectionIndexXy8(
            unitVectors.towards,
            cameraAngle,
            false,
          )
        ];
      switch (item.config.which) {
        case "head":
          return playableTailwindSpriteClassname({
            spritesheetName: "blockstack" as "blockstack",
            character: "head",
            action: "idle",
            facingXy8,
          });
        case "heels":
          return playableTailwindSpriteClassname({
            spritesheetName: "blockstack" as "blockstack",
            character: "heels",
            action: "idle",
            facingXy8,
          });
        default:
          item.config.which satisfies never;
      }
      break;
    }
    case "sceneryPlayer": {
      const facingXy8 =
        directionsXy8Octants[
          resolveSpriteDirectionIndexXy8(
            unitVectors[item.config.direction],
            cameraAngle,
            false,
          )
        ];
      switch (item.config.which) {
        case "head":
        case "headOverHeels":
          return playableTailwindSpriteClassname({
            spritesheetName: "blockstack" as "blockstack",
            character: "head",
            action: "idle",
            facingXy8,
          });
        case "heels":
          return playableTailwindSpriteClassname({
            spritesheetName: "blockstack" as "blockstack",
            character: "heels",
            action: "idle",
            facingXy8,
          });
        default:
          item.config.which satisfies never;
      }
      break;
    }
    case "firedDoughnut":
      return twClass(`texture-bubbles_taupe_2`);
    case "wall": {
      // a wall facing a hidden side shows as the wall opposite it
      const resolvedFacingArtIndexXy4 = resolveSpriteDirectionIndexXy4(
        unitVectors[item.config.direction],
        cameraAngle,
        false,
      );
      switch (resolvedFacingArtIndexXy4) {
        case directionIndexXy8.away:
        case directionIndexXy8.towards:
          switch (scenery) {
            case "blacktooth":
              return twClass(`texture-blacktooth_wall_plain_d2`);
            case "egyptus":
              return twClass(`texture-egyptus_wall_hieroglyphics_d2`);
            case "bookworld":
              return twClass(`texture-bookworld_wall_book_d2`);
            case "penitentiary":
              return twClass(`texture-penitentiary_wall_loop_d2`);
            case "safari":
              return twClass(`texture-safari_wall_wall_d2`);
            case "jail":
              return twClass(`texture-jail_wall_bars_d2`);
            case "market":
              return twClass(`texture-market_wall_fruits_d2`);
            case "moonbase":
              return twClass(`texture-moonbase_dark_wall_window1_d2`);
            default:
              scenery satisfies never;
          }
          break;
        case directionIndexXy8.left:
        case directionIndexXy8.right:
          switch (scenery) {
            case "blacktooth":
              return twClass(`texture-blacktooth_wall_plain_d0`);
            case "egyptus":
              return twClass(`texture-egyptus_wall_hieroglyphics_d0`);
            case "bookworld":
              return twClass(`texture-bookworld_wall_book_d0`);
            case "penitentiary":
              return twClass(`texture-penitentiary_wall_loop_d0`);
            case "safari":
              return twClass(`texture-safari_wall_wall_d0`);
            case "jail":
              return twClass(`texture-jail_wall_bars_d0`);
            case "market":
              return twClass(`texture-market_wall_fruits_d0`);
            case "moonbase":
              return twClass(`texture-moonbase_dark_wall_window1_d0`);
            default:
              scenery satisfies never;
          }
          break;
        default:
          resolvedFacingArtIndexXy4 satisfies never;
      }
      break;
    }
    case "floor":
      switch (item.config.floorType) {
        case "standable":
          switch (item.config.scenery) {
            case "blacktooth":
              return twClass(`texture-blacktooth_floor`);
            case "egyptus":
              return twClass(`texture-egyptus_floor`);
            case "bookworld":
              return twClass(`texture-bookworld_floor`);
            case "penitentiary":
              return twClass(`texture-penitentiary_floor`);
            case "safari":
              return twClass(`texture-safari_floor`);
            case "jail":
              return twClass(`texture-jail_floor`);
            case "market":
              return twClass(`texture-market_floor`);
            case "moonbase":
              return twClass(`texture-moonbase_floor`);
            default:
              item.config.scenery satisfies never;
          }
          break;
        case "deadly":
          return twClass("texture-generic_floor_deadly");
        case "none":
          return twClass("texture-blank");
      }

      return twClass(`texture-blacktooth_floor`);
    case "bubbles":
      return twClass(`texture-bubbles_white_1`);
    case "emitter":
    case "timer":
    case "floatingText":
      // these have no sprite of their own - they are shown as a font-text glyph
      // (see itemGlyph) where the DOM context allows text, and blank otherwise:
      return twClass("texture-blank");
    case "button":
      return twClass("texture-buttonInGame");
    case "lamp": {
      const resolvedFacingArtIndexXy4 = resolveSpriteDirectionIndexXy4(
        unitVectors[item.config.direction],
        cameraAngle,
        false,
      );
      switch (resolvedFacingArtIndexXy4) {
        case directionIndexXy8.left:
          return item.config.disabled ?
              twClass("texture-lamp_off_d0")
            : twClass("texture-lamp_on_d0");
        case directionIndexXy8.away:
          return item.config.disabled ?
              twClass("texture-lamp_off_d2")
            : twClass("texture-lamp_on_d2");
        case directionIndexXy8.towards:
          return item.config.disabled ?
              twClass("texture-lamp_off_d6")
            : twClass("texture-lamp_on_d6");
        case directionIndexXy8.right:
          return item.config.disabled ?
              twClass("texture-lamp_off_d4")
            : twClass("texture-lamp_on_d4");
        default:
          resolvedFacingArtIndexXy4 satisfies never;
      }
      break;
    }
    case "mirror": {
      const { number: mirrorPaneNumber } = resolveMirrorPaneNumber(
        cameraAngle,
        item.config.orientation,
        0,
        // never spun, as it isn't in play:
        undefined,
        undefined,
      );
      switch (mirrorPaneNumber) {
        case 0:
          return twClass("texture-mirror_d0");
        case 1:
          return twClass("texture-mirror_d1");
        case 2:
          return twClass("texture-mirror_d2");
        case 3:
          return twClass("texture-mirror_d3");
        default:
          mirrorPaneNumber satisfies never;
      }
      break;
    }
    default:
      item satisfies never;
      return twClass("texture-blank");
  }
  throw new Error("by the types, this shouldn't be possible");
};

/**
 * The single-character glyph shown for items that have no sprite of their own
 * (emitter, timer, floating-text). Rendered as font text by DOM consumers;
 * `undefined` means the item has a real sprite ({@link textureForItem}).
 */
export const itemGlyph = (item: JsonItemUnion): string | undefined => {
  switch (item.type) {
    case "emitter":
      return "E";
    case "timer":
      return "T";
    case "floatingText":
      return "t";
    default:
      return undefined;
  }
};
