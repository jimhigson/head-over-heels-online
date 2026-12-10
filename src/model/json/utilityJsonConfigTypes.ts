import type { Xyz } from "../../utils/vectors/vectors";

export const blockStyles = ["organic", "artificial", "book", "tower"] as const;
export type BlockStyle = (typeof blockStyles)[number];

/**
 * how a monster or moving platform moves itself, from its config's `movement`.
 * In the source this is called the item's locomotion - the json keeps
 * `movement` so existing rooms and saves stay valid
 */
export type JsonMovement =
  | "anticlockwise"
  | "back-forth"
  | "clockwise"
  | "forwards"
  | "patrol-randomly-diagonal"
  | "patrol-randomly-xy4"
  | "towards-analogue"
  | "towards-on-shortest-axis-xy4"
  | "towards-tripped-on-axis-xy4"
  | "unmoving"
  | { type: "towards-analogue"; walkTowardsRadius: number }
  // same as patrol-randomly-xy4 but sometimes walks backwards - kind of because
  // it is funny really to see the big head computer robots doing this
  | "patrol-randomly-xy4-and-reverse"
  | "patrol-randomly-xy8"
  // special case for emperor's guardian - runs away if you have the first 4 crowns
  | "towards-analogue-unless-planet-crowns"
  | { type: "towards-analogue-unless-planet-crowns"; walkTowardsRadius: number }
  // turns towards the player while staying still (elephant heads in the remake)
  | "turn-to-player";

/**
 * legal values for disabled property for some items, in the order the editor
 * lists them
 */
export const disabledValues = [
  // disabled or not (absent: not), potentially overridable (switchable) in item state in-game using switches
  false,
  // wakes up once when the player is near and does not turn off if they move away
  "until-player-near",
  // ie, moving blocks that start when you stand on them
  "until-stand",
  true,
] as const;
export type Disabled = (typeof disabledValues)[number];

// to validate a union as a subset of JsonMovement
export type MovementsSubset<U extends JsonMovement> = U;

export type ConsolidatableConfig = {
  times?: Partial<Xyz>;
};
