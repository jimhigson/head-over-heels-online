import type { UnknownRecord } from "type-fest";

import { entries, keys } from "../../utils/entries";
import {
  type SettingSide,
  sideStatesOf,
  type TargetOptions,
} from "./targetOptionsInControls";

/**
 * the options with fields of a setting's state replaced - a field given as
 * undefined is taken out, so that setting leaves it unchanged, and a state
 * left with no fields is taken out
 */
export const targetOptionsWithStateFields = (
  options: TargetOptions,
  side: SettingSide,
  sideStateFields: UnknownRecord,
): TargetOptions => {
  const sideState = Object.fromEntries(
    entries<string, unknown>({
      ...sideStatesOf(options)[side],
      ...sideStateFields,
    }).filter(([, value]) => value !== undefined),
  );
  const optionsWithoutState = Object.fromEntries(
    entries<string, unknown>(options).filter(([name]) => name !== side),
  );
  // the fields are of the state for the options' own type:
  return (
    keys(sideState).length === 0 ?
      optionsWithoutState
    : { ...optionsWithoutState, [side]: sideState }) as TargetOptions;
};
