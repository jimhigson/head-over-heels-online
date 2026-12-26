import type { ItemInPlayType } from "../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemSoundRenderContext } from "./ItemSoundRenderContext";
import type {
  ItemSoundRenderer,
  ItemSoundRendererConstructableClass,
} from "./ItemSoundRenderer";
import { BallSoundRenderer } from "./itemSoundRenderers/BallSoundRenderer";
import { BubblesSoundRenderer } from "./itemSoundRenderers/BubblesSoundRenderer";
import { ButtonSoundRenderer } from "./itemSoundRenderers/ButtonSoundRenderer";
import { CharlesSoundRenderer } from "./itemSoundRenderers/CharlesSoundRenderer";
import { ConveyorSoundRenderer } from "./itemSoundRenderers/ConveyorSoundRenderer";
import { DrumSoundRenderer } from "./itemSoundRenderers/DrumSoundRenderer";
import { EmitterSoundRenderer } from "./itemSoundRenderers/EmitterSoundRenderer";
import { FiredDoughnutSoundRenderer } from "./itemSoundRenderers/FiredDoughnutSoundRenderer";
import { FreeItemSoundRenderer } from "./itemSoundRenderers/generic/FreeItemSoundRenderer";
import { LampSoundRenderer } from "./itemSoundRenderers/LampSoundRenderer";
import { LiftSoundRenderer } from "./itemSoundRenderers/LiftSoundRenderer";
import { MonsterSoundRenderer } from "./itemSoundRenderers/MonsterSoundRenderer";
import { MovingPlatformSoundRenderer } from "./itemSoundRenderers/MovingPlatformSoundRenderer";
import { ParticleSoundRenderer } from "./itemSoundRenderers/ParticleSoundRenderer";
import { PlayableSoundRenderer } from "./itemSoundRenderers/PlayableSoundRenderer";
import { PortableBlockSoundRenderer } from "./itemSoundRenderers/PortableBlockSoundRenderer";
import { PushableBlockSoundRenderer } from "./itemSoundRenderers/PushableBlockSoundRenderer";
import { SlidingBlockSoundRenderer } from "./itemSoundRenderers/SlidingBlockSoundRenderer";
import { SlidingDeadlySoundRenderer } from "./itemSoundRenderers/SlidingDeadlySoundRenderer";
import { SoundEffectSoundRenderer } from "./itemSoundRenderers/SoundEffectSoundRenderer";
import { SpringSoundRenderer } from "./itemSoundRenderers/SpringSoundRenderer";
import { SwitchSoundRenderer } from "./itemSoundRenderers/SwitchSoundRenderer";
import { TeleporterSoundRenderer } from "./itemSoundRenderers/TeleporterSoundRenderer";
import { ToasterSoundRenderer } from "./itemSoundRenderers/ToasterSoundRenderer";

/**
 * the class that renders this item's sound, if it makes any
 */
const soundRendererClassFor = (item: UnionOfAllItemInPlayTypes) => {
  switch (item.type) {
    case "ball":
      return BallSoundRenderer;
    case "bubbles":
      return BubblesSoundRenderer;
    case "button":
      return ButtonSoundRenderer;
    case "charles":
      return CharlesSoundRenderer;
    case "conveyor":
      return ConveyorSoundRenderer;
    case "deadlyBlock":
      return item.config.style === "toaster" ? ToasterSoundRenderer : undefined;
    case "emitter":
      return EmitterSoundRenderer;
    case "firedDoughnut":
      return FiredDoughnutSoundRenderer;
    case "head":
    case "headOverHeels":
    case "heels":
      return PlayableSoundRenderer;
    case "lamp":
      return LampSoundRenderer;
    case "lift":
      return LiftSoundRenderer;
    case "bubbleRobot":
    case "computerBot":
    case "cyberman":
    case "dalek":
    case "elephant":
    case "elephantHead":
    case "emperor":
    case "emperorsGuardian":
    case "helicopterBug":
    case "homingBot":
    case "monkey":
    case "skiHead":
    case "turtle":
      return MonsterSoundRenderer;
    case "moveableDeadly":
    case "pickup":
    case "sceneryCrown":
    case "sceneryPlayer":
      return FreeItemSoundRenderer satisfies ItemSoundRendererConstructableClass<
        "moveableDeadly" | "pickup" | "sceneryCrown" | "sceneryPlayer"
      >;
    case "movingPlatform":
      return MovingPlatformSoundRenderer;
    case "particle":
      return ParticleSoundRenderer;
    case "portableBlock":
      return item.config.style === "drum" ?
          DrumSoundRenderer
        : PortableBlockSoundRenderer;
    case "portableTeleporter":
    case "teleporter":
      return TeleporterSoundRenderer;
    case "pushableBlock":
      return PushableBlockSoundRenderer;
    case "slidingBlock":
      return SlidingBlockSoundRenderer;
    case "slidingDeadly":
      return SlidingDeadlySoundRenderer;
    case "soundEffect":
      return SoundEffectSoundRenderer;
    case "spring":
      return SpringSoundRenderer;
    case "switch":
      return SwitchSoundRenderer;
    default:
      // item renders no sounds
      return undefined;
  }
};

export const createSoundRenderer = <T extends ItemInPlayType>(
  renderContext: ItemSoundRenderContext<T>,
): ItemSoundRenderer<T> | undefined => {
  const SoundRendererClass = soundRendererClassFor(renderContext.item) as
    ItemSoundRendererConstructableClass<T> | undefined;

  return SoundRendererClass === undefined ?
      // item renders no sounds
      undefined
    : new SoundRendererClass(renderContext);
};
