import {
  targetOptionSettings,
  type TargetsToolTargetJsonItem,
} from "./targetOptionSettings";
import type { TargetOptions } from "./targetOptionsInModifies";

/**
 * the state for both settings that leaves the target as its config has it
 */
const unchangingSideState = (
  targetJsonItem: TargetsToolTargetJsonItem,
): TargetOptions => {
  switch (targetJsonItem.type) {
    case "lift": {
      const {
        config: { top, bottom },
      } = targetJsonItem;
      return { trueState: { top, bottom }, falseState: { top, bottom } };
    }
    case "emitter": {
      const {
        config: { maximum, period },
      } = targetJsonItem;
      return {
        trueState: { maximum, period },
        falseState: { maximum, period },
      };
    }
    default:
      return {};
  }
};

/**
 * the options a newly targeted item gets: each of its settings' default for
 * how its controllers rest, and for both settings the numbers its config has
 */
export const defaultTargetOptions = (
  targetJsonItem: TargetsToolTargetJsonItem,
  /**
   * whether the targeting controllers sit on until something changes them
   */
  restsOn: boolean,
): TargetOptions =>
  Object.assign(
    unchangingSideState(targetJsonItem),
    ...targetOptionSettings[targetJsonItem.type].map(
      ({ defaultChoice }) => defaultChoice(restsOn).shorthands,
    ),
  );
