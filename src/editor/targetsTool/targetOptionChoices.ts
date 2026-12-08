import nanoEqual from "nano-equal";
import type { UnknownRecord } from "type-fest";

import { entries, keys } from "../../utils/entries";
import type {
  TargetOptionChoice,
  TargetOptionSetting,
  TargetsToolTargetType,
} from "./targetOptionSettings";
import { sideStatesOf, type TargetOptions } from "./targetOptionsInModifies";

type AnyTargetOptionSetting = TargetOptionSetting<TargetsToolTargetType>;

/**
 * the shorthands that any of the setting's choices give
 */
const shorthandsOfSetting = ({
  choices,
}: AnyTargetOptionSetting): ReadonlySet<string> =>
  new Set(choices.flatMap(({ shorthands }) => keys<string>(shorthands)));

/**
 * the setting's choice that the options make, or undefined if they make none
 * of them (eg from json giving a mix)
 */
export const chosenTargetOptionChoice = (
  options: TargetOptions,
  setting: AnyTargetOptionSetting,
): TargetOptionChoice<TargetsToolTargetType> | undefined => {
  const optionsRecord: UnknownRecord = options;
  const settingShorthands = Object.fromEntries(
    shorthandsOfSetting(setting)
      .values()
      .filter((shorthand) => optionsRecord[shorthand] !== undefined)
      .map((shorthand) => [shorthand, optionsRecord[shorthand]]),
  );
  return setting.choices.find(({ shorthands }) =>
    nanoEqual(shorthands, settingShorthands),
  );
};

/**
 * the options with the setting's shorthands replaced by the choice's
 */
export const targetOptionsWithChoice = (
  options: TargetOptions,
  setting: AnyTargetOptionSetting,
  { shorthands }: TargetOptionChoice<TargetsToolTargetType>,
): TargetOptions => {
  const settingShorthands = shorthandsOfSetting(setting);
  const withoutSetting = Object.fromEntries(
    entries<string, unknown>(options).filter(
      ([shorthand]) => !settingShorthands.has(shorthand),
    ),
  );
  // the choice is one of the setting for the options' own type:
  return { ...withoutSetting, ...shorthands } as TargetOptions;
};

/**
 * the options with fields of a setting's state replaced - a field given as
 * undefined is taken out, so that setting leaves it unchanged
 */
export const targetOptionsWithSideState = (
  options: TargetOptions,
  side: "falseState" | "trueState",
  sideStateFields: UnknownRecord,
): TargetOptions => {
  const sideState = Object.fromEntries(
    entries<string, unknown>({
      ...sideStatesOf(options)[side],
      ...sideStateFields,
    }).filter(([, value]) => value !== undefined),
  );
  // the fields are of the state for the options' own type:
  return { ...options, [side]: sideState } as TargetOptions;
};
