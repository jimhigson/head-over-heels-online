import type { DistributedPick } from "type-fest";

import type { PlayableItem } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../model/itemInPlay/ItemState";
import type { CharacterName } from "../../model/modelTypes";

/**
 * if a player loses a life and comes into a room again, the part of their state that
 * is restored
 */
export type PlayableEntryState = DistributedPick<
  ItemState<CharacterName, string, string>,
  | "action"
  | "autoWalk"
  | "box"
  | "direction"
  | "jumped"
  | "jumpStartZ"
  | "teleporting"
  | "vels"
  | "visualFacingVector"
>;
export const entryState = ({
  state: {
    box,
    direction,
    autoWalk,
    action,
    vels,
    teleporting,
    jumped,
    jumpStartZ,
    visualFacingVector,
  },
}: PlayableItem): PlayableEntryState => {
  return {
    box,
    direction,
    autoWalk,
    action,
    // need to capture this so a player who dies teleporting doesn't stay teleporting when they respawn,
    // or if they teleported in, they teleport in again:
    teleporting,
    // vels is (unusually) a mutable object on the state, so it needs to be
    // copied for safety:
    vels: { ...vels },
    jumped,
    jumpStartZ,
    visualFacingVector,
  };
};
