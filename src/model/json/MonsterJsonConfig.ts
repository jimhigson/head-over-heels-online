import { directionsXy4, type DirectionXy4 } from "../../utils/vectors/vectors";
import type { TypeOrValue } from "./getTypeOrValue";
import type { Disabled, JsonMovement } from "./utilityJsonConfigTypes";

/**
 * the movements each monster is allowed - the single source of truth, from which
 * the per-monster `movement` types below are derived (rather than duplicating the
 * lists in both the types and runtime code)
 */
const monsterMovements = {
  bubbleRobot: ["patrol-randomly-xy8"],
  computerBot: [
    // moonbase16
    "patrol-randomly-xy4-and-reverse",
    "towards-on-shortest-axis-xy4",
  ],
  dalek: ["patrol-randomly-diagonal"],
  elephant: ["patrol-randomly-xy4"],
  elephantHead: ["turn-to-player"],
  emperor: [
    "towards-analogue" as
      | "towards-analogue"
      | { type: "towards-analogue"; walkTowardsRadius: number },
  ],
  emperorsGuardian: [
    "towards-analogue-unless-planet-crowns" as
      | "towards-analogue-unless-planet-crowns"
      | {
          type: "towards-analogue-unless-planet-crowns";
          walkTowardsRadius: number;
        },
  ],
  helicopterBug: [
    // blacktooth53market
    "towards-analogue" as
      | "towards-analogue"
      | { type: "towards-analogue"; walkTowardsRadius: number },
    "patrol-randomly-xy8",
  ],
  homingBot: ["towards-tripped-on-axis-xy4"],
  monkey: [
    // moonbase16
    "patrol-randomly-xy4",
    "towards-on-shortest-axis-xy4",
  ],
  skiHead: [
    // #bookworld31
    "back-forth",
    "clockwise",
    // remake
    "forwards",
  ],
  turtle: [
    "back-forth",
    "clockwise",
    // remake
    "anticlockwise",
    "forwards",
  ],
  cyberman: ["towards-on-shortest-axis-xy4"],
} as const satisfies Record<string, readonly JsonMovement[]>;

export type MonsterWhich = keyof typeof monsterMovements;

/**
 * the movements valid for a given monster (in the source, its locomotions - see
 * `JsonMovement`)
 */
export type MonsterMovement<W extends MonsterWhich> =
  (typeof monsterMovements)[W][number];

/**
 * `monsterMovements` typed as it is at run time: names only, never the
 * object forms its type allows in configs
 */
export const monsterMovementNames = monsterMovements as {
  [W in MonsterWhich]: readonly TypeOrValue<MonsterMovement<W>>[];
};

/**
 * the `disabled` values each monster's config allows - the single source of
 * truth, from which the per-monster `disabled` types below are derived
 */
const monsterDisabledValues = {
  bubbleRobot: [false, true],
  computerBot: [false, true],
  dalek: [false, true],
  elephant: [false, true],
  elephantHead: [false, true],
  emperor: [false, true],
  emperorsGuardian: [false, true],
  helicopterBug: [false, true],
  homingBot: [false, true],
  monkey: [false, true],
  skiHead: [false, true],
  turtle: [false, true],
  cyberman: [
    // false (the default): walking around normally
    false,
    // can wake up from charging:
    "until-player-near" as
      | "until-player-near"
      | { type: "until-player-near"; wakeIfNearRadius: number },
    // true: charging and does not wake up when approached
    true,
  ],
} as const satisfies {
  [W in MonsterWhich]: readonly ({ type: Disabled } | Disabled)[];
};

/**
 * the `disabled` values valid for a given monster
 */
export type MonsterDisabled<W extends MonsterWhich> =
  (typeof monsterDisabledValues)[W][number];

/**
 * `monsterDisabledValues` typed as it is at run time: names only, never the
 * object forms its type allows in configs
 */
export const monsterDisabledValueNames = monsterDisabledValues as {
  [W in MonsterWhich]: readonly TypeOrValue<MonsterDisabled<W>>[];
};

/**
 * the `startDirection` values each monster's config allows - the single source
 * of truth, from which the per-monster `startDirection` types below are
 * derived. Monsters not listed have no start direction
 */
export const monsterStartDirectionValues = {
  computerBot: directionsXy4,
  elephantHead: directionsXy4,
  monkey: directionsXy4,
  skiHead: directionsXy4,
  turtle: directionsXy4,
  cyberman: directionsXy4,
} as const satisfies { [W in MonsterWhich]?: readonly DirectionXy4[] };

/**
 * the `startDirection` values valid for a given monster
 */
export type MonsterStartDirection<
  W extends keyof typeof monsterStartDirectionValues,
> = (typeof monsterStartDirectionValues)[W][number];

export type CybermanConfig = {
  which: "cyberman";
  disabled?: MonsterDisabled<"cyberman">;
  movement: MonsterMovement<"cyberman">;
  startDirection: MonsterStartDirection<"cyberman">;
};

export type MonsterJsonConfig =
  | {
      which: "bubbleRobot";
      movement: MonsterMovement<"bubbleRobot">;
      disabled?: MonsterDisabled<"bubbleRobot">;
    }
  | {
      which: "computerBot";
      movement: MonsterMovement<"computerBot">;
      startDirection: MonsterStartDirection<"computerBot">;
      disabled?: MonsterDisabled<"computerBot">;
    }
  | {
      which: "dalek";
      movement: MonsterMovement<"dalek">;
      disabled?: MonsterDisabled<"dalek">;
    }
  | {
      which: "elephant";
      movement: MonsterMovement<"elephant">;
      disabled?: MonsterDisabled<"elephant">;
    }
  | {
      which: "elephantHead";
      movement: MonsterMovement<"elephantHead">;
      startDirection: MonsterStartDirection<"elephantHead">;
      // is always unmoving:
      disabled?: MonsterDisabled<"elephantHead">;
    }
  | {
      which: "emperor";
      movement: MonsterMovement<"emperor">;
      disabled?: MonsterDisabled<"emperor">;
    }
  | {
      which: "emperorsGuardian";
      movement: MonsterMovement<"emperorsGuardian">;
      disabled?: MonsterDisabled<"emperorsGuardian">;
    }
  | {
      which: "helicopterBug";
      movement: MonsterMovement<"helicopterBug">;
      disabled?: MonsterDisabled<"helicopterBug">;
    }
  | {
      which: "homingBot";
      movement: MonsterMovement<"homingBot">;
      disabled?: MonsterDisabled<"homingBot">;
    }
  | {
      which: "monkey";
      movement: MonsterMovement<"monkey">;
      startDirection: MonsterStartDirection<"monkey">;
      disabled?: MonsterDisabled<"monkey">;
    }
  | {
      which: "skiHead";
      disabled?: MonsterDisabled<"skiHead">;
      movement: MonsterMovement<"skiHead">;
      startDirection: MonsterStartDirection<"skiHead">;
      style: "greenAndPink" | "starsAndStripes";
    }
  | {
      which: "turtle";
      movement: MonsterMovement<"turtle">;
      startDirection: MonsterStartDirection<"turtle">;
      disabled?: MonsterDisabled<"turtle">;
    }
  | CybermanConfig;
