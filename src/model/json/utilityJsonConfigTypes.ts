import type { Xyz } from "../../utils/vectors/vectors";

export const blockStyles = ["organic", "artificial", "book", "tower"] as const;
export type BlockStyle = (typeof blockStyles)[number];

/**
 * how a monster or moving platform moves itself, from its config's `locomotion`
 */
export type JsonLocomotion =
  | "anticlockwise"
  | "back-forth"
  | "clockwise"
  | "forwards"
  | "patrol-randomly-diagonal"
  | "patrol-randomly-xy4"
  | "towards-analogue"
  | "towards-on-shortest-axis-xy4"
  | "towards-tripped-on-axis-xy4"
  | { type: "towards-analogue"; walkTowardsRadius?: number }
  // same as patrol-randomly-xy4 but sometimes walks backwards - kind of because
  // it is funny really to see the big head computer robots doing this
  | "patrol-randomly-xy4-and-reverse"
  | "patrol-randomly-xy8"
  // special case for emperor's guardian - runs away if you have the first 4 crowns
  | "towards-analogue-unless-planet-crowns"
  | {
      type: "towards-analogue-unless-planet-crowns";
      walkTowardsRadius?: number;
    }
  // turns towards the player while staying still (elephant heads in the remake)
  | "turn-to-player";

/**
 * what wakes a monster or moving platform that starts disabled, from its
 * config's `wakesOn`
 */
export type WakesOn =
  // wakes up once when the player is near and does not turn off if they move away
  | "player-near"
  // the same, within a given radius:
  | { type: "player-near"; radius?: number }
  // ie, moving blocks that start when you stand on them
  | "stand";

export const booleanValues = [false, true] as const;

/**
 * a boolean that may be left out, meaning false
 */
export const optionalBooleanValues = [undefined, ...booleanValues] as const;

export type ConsolidatableConfig = {
  times?: Partial<Xyz>;
};
