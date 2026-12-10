import type {
  ItemInPlay,
  ItemInPlayType,
} from "../../model/itemInPlay/ItemInPlay";
import type { SceneryName } from "../../sprites/planets";

/** this union is only here to check that it is equal to the 'live' one in the codebase */
type GeneratedTypeUnion =
  | "ball"
  | "barrier"
  | "block"
  | "blocker"
  | "bubbleRobot"
  | "bubbles"
  | "button"
  | "charles"
  | "computerBot"
  | "conveyor"
  | "cyberman"
  | "dalek"
  | "deadlyBlock"
  | "doorFrame"
  | "doorLegs"
  | "editorGhost"
  | "elephant"
  | "elephantHead"
  | "emitter"
  | "emperor"
  | "emperorsGuardian"
  | "firedDoughnut"
  | "floatingText"
  | "floor"
  | "head"
  | "headOverHeels"
  | "heels"
  | "helicopterBug"
  | "homingBot"
  | "hushPuppy"
  | "joystick"
  | "lamp"
  | "lift"
  | "lightBeam"
  | "mirror"
  | "monkey"
  | "moveableDeadly"
  | "movingPlatform"
  | "outOfBounds"
  | "particle"
  | "pickup"
  | "portableBlock"
  | "portableTeleporter"
  | "portal"
  | "pushableBlock"
  | "sceneryCrown"
  | "sceneryPlayer"
  | "skiHead"
  | "slidingBlock"
  | "slidingDeadly"
  | "soundEffect"
  | "spikes"
  | "spring"
  | "stopAutowalk"
  | "switch"
  | "teleporter"
  | "timer"
  | "turtle"
  | "wall";
type Check1<T extends GeneratedTypeUnion> = { anything: T };
type Check2<T extends ItemInPlayType> = { anything: T };
/* oxlint-disable no-unused-vars */
type Test1 = Check1<ItemInPlayType>;
type Test2 = Check2<GeneratedTypeUnion>;
/* oxlint-enable no-unused-vars */

export type ItemTypeUnion<
  T extends ItemInPlayType,
  RoomId extends string = string,
  RoomItemId extends string = string,
  ScN extends SceneryName = SceneryName,
> =
  | (T extends "ball" ? ItemInPlay<"ball", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "barrier" ?
      ItemInPlay<"barrier", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "block" ?
      ItemInPlay<"block", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "blocker" ?
      ItemInPlay<"blocker", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "bubbleRobot" ?
      ItemInPlay<"bubbleRobot", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "bubbles" ?
      ItemInPlay<"bubbles", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "button" ?
      ItemInPlay<"button", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "charles" ?
      ItemInPlay<"charles", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "computerBot" ?
      ItemInPlay<"computerBot", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "conveyor" ?
      ItemInPlay<"conveyor", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "cyberman" ?
      ItemInPlay<"cyberman", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "dalek" ?
      ItemInPlay<"dalek", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "deadlyBlock" ?
      ItemInPlay<"deadlyBlock", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "doorFrame" ?
      ItemInPlay<"doorFrame", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "doorLegs" ?
      ItemInPlay<"doorLegs", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "editorGhost" ?
      ItemInPlay<"editorGhost", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "elephant" ?
      ItemInPlay<"elephant", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "elephantHead" ?
      ItemInPlay<"elephantHead", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "emitter" ?
      ItemInPlay<"emitter", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "emperor" ?
      ItemInPlay<"emperor", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "emperorsGuardian" ?
      ItemInPlay<"emperorsGuardian", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "firedDoughnut" ?
      ItemInPlay<"firedDoughnut", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "floatingText" ?
      ItemInPlay<"floatingText", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "floor" ?
      ItemInPlay<"floor", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "head" ? ItemInPlay<"head", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "headOverHeels" ?
      ItemInPlay<"headOverHeels", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "heels" ?
      ItemInPlay<"heels", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "helicopterBug" ?
      ItemInPlay<"helicopterBug", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "homingBot" ?
      ItemInPlay<"homingBot", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "hushPuppy" ?
      ItemInPlay<"hushPuppy", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "joystick" ?
      ItemInPlay<"joystick", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "lamp" ? ItemInPlay<"lamp", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "lift" ? ItemInPlay<"lift", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "lightBeam" ?
      ItemInPlay<"lightBeam", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "mirror" ?
      ItemInPlay<"mirror", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "monkey" ?
      ItemInPlay<"monkey", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "moveableDeadly" ?
      ItemInPlay<"moveableDeadly", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "movingPlatform" ?
      ItemInPlay<"movingPlatform", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "outOfBounds" ?
      ItemInPlay<"outOfBounds", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "particle" ?
      ItemInPlay<"particle", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "pickup" ?
      ItemInPlay<"pickup", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "portableBlock" ?
      ItemInPlay<"portableBlock", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "portableTeleporter" ?
      ItemInPlay<"portableTeleporter", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "portal" ?
      ItemInPlay<"portal", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "pushableBlock" ?
      ItemInPlay<"pushableBlock", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "sceneryCrown" ?
      ItemInPlay<"sceneryCrown", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "sceneryPlayer" ?
      ItemInPlay<"sceneryPlayer", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "skiHead" ?
      ItemInPlay<"skiHead", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "slidingBlock" ?
      ItemInPlay<"slidingBlock", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "slidingDeadly" ?
      ItemInPlay<"slidingDeadly", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "soundEffect" ?
      ItemInPlay<"soundEffect", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "spikes" ?
      ItemInPlay<"spikes", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "spring" ?
      ItemInPlay<"spring", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "stopAutowalk" ?
      ItemInPlay<"stopAutowalk", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "switch" ?
      ItemInPlay<"switch", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "teleporter" ?
      ItemInPlay<"teleporter", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "timer" ?
      ItemInPlay<"timer", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "turtle" ?
      ItemInPlay<"turtle", RoomId, RoomItemId, RoomItemId, ScN>
    : never)
  | (T extends "wall" ? ItemInPlay<"wall", RoomId, RoomItemId, RoomItemId, ScN>
    : never);
