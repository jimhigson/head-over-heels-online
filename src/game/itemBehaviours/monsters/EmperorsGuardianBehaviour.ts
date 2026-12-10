import { MonsterBehaviour } from "./MonsterBehaviour";

/**
 * the emperor's guardian
 */
export class EmperorsGuardianBehaviour extends MonsterBehaviour {
  /**
   * as stated in the manual - the guardian doesn't like doughnuts, so they do
   * nothing when they hit this weird floating bubble guy
   */
  override readonly isDistractedByDoughnuts = false;
}
